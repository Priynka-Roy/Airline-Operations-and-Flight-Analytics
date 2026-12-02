from pathlib import Path

import pandas as pd
import pytest
from streamlit.testing.v1 import AppTest

ROOT = Path(__file__).resolve().parents[1]


def app(page):
    at = AppTest.from_file(str(ROOT / "streamlit_app.py"), default_timeout=30).run()
    at.sidebar.radio[0].set_value(page).run()
    assert not at.exception
    return at


@pytest.mark.parametrize("page", ["Executive overview", "Airlines", "Airports & routes", "Disruption & trends", "Methods & data"])
def test_pages(page):
    app(page)


def test_kpi_population_and_reconciliation():
    annual = pd.read_csv(ROOT / "data/reference/annual_reference.csv").iloc[0]
    assert annual.Flights == 7001619
    assert annual.OnTime == 5344846
    assert annual.Eligible == 6879484
    assert annual.Completed - annual.Eligible == 1
    for name in ["airline", "month", "origin", "destination", "route", "weekday", "departure_band"]:
        totals = pd.read_csv(ROOT / f"data/reference/{name}_reference.csv").drop(columns="Group").sum()
        pd.testing.assert_series_equal(totals, annual, check_names=False, check_dtype=False)
    at = app("Executive overview")
    assert at.metric[0].value == "7,001,619"
    assert at.metric[1].value == "77.69%"


def test_empty_airline_selection_and_single_carrier():
    at = app("Airlines")
    at.multiselect[0].set_value(["AA"]).run()
    assert not at.exception
    assert len(at.dataframe[0].value) == 1
    at.number_input[0].set_value(10000000).run()
    assert not at.exception
    assert any("No carriers" in x.value for x in at.info)


def test_route_filters_and_empty_results():
    at = app("Airports & routes")
    at.selectbox[0].set_value("Directed routes").run()
    at.selectbox[1].set_value("JFK").run()
    assert not at.exception
    assert at.dataframe[0].value["Origin"].eq("JFK").all()
    at.number_input[0].set_value(10000000).run()
    assert not at.exception
    assert any("No groups" in x.value for x in at.info)


def test_destination_and_weekday_views():
    at = app("Airports & routes")
    at.selectbox[0].set_value("Destination airports").run()
    at.text_input[0].set_value("JFK").run()
    assert not at.exception
    assert at.dataframe[0].value["Group / route"].eq("JFK").all()
    at = app("Disruption & trends")
    at.selectbox[0].set_value("2025-01").run()
    at.selectbox[1].set_value("Scheduled departure band").run()
    assert not at.exception

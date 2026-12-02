"""AeroInsight: a portable Streamlit view of the audited 2025 BTS aggregates."""
from pathlib import Path

import pandas as pd
import plotly.express as px
import streamlit as st

ROOT = Path(__file__).resolve().parent
st.set_page_config(page_title="AeroInsight | Flight operations", page_icon="✈️", layout="wide")


@st.cache_data
def load(name):
    frame = pd.read_csv(ROOT / "data" / "reference" / f"{name}_reference.csv")
    for column in frame.columns.drop("Group", errors="ignore"):
        frame[column] = pd.to_numeric(frame[column], errors="raise")
    return rates(frame)


def rates(frame):
    frame = frame.copy()
    for target, numerator, denominator in [
        ("On-time %", "OnTime", "Eligible"),
        ("Delayed 15+ %", "Delayed", "Eligible"),
        ("Cancellation %", "Cancelled", "Flights"),
        ("Diversion %", "Diverted", "Flights"),
        ("Cause completeness %", "CauseComplete", "CauseEligible"),
    ]:
        frame[target] = 100 * frame[numerator].div(frame[denominator].replace(0, float("nan")))
    frame["Mean arrival delay (min)"] = frame.SignedMinutes.div(frame.Eligible.replace(0, float("nan")))
    return frame


def metrics(row):
    for box, label, value in zip(st.columns(4),
        ["Reported flights", "On-time arrivals", "Cancellations", "Mean signed arrival delay"],
        [f"{row.Flights:,.0f}", f"{row['On-time %']:.2f}%", f"{row['Cancellation %']:.2f}%", f"{row['Mean arrival delay (min)']:.2f} min"]):
        box.metric(label, value)


def table(frame, name):
    st.dataframe(frame, hide_index=True, width="stretch")
    st.download_button("Download this table (CSV)", frame.to_csv(index=False).encode(),
                       file_name=f"aeroinsight-{name}.csv", mime="text/csv", key=f"download_{name}")


st.caption("PRIYNKA ROY · OPERATIONS ANALYTICS · 2025")
st.title("AeroInsight")
st.markdown("### Where does the flight experience break down?")
st.write("Explore punctuality, disruption and reported delay attribution across US reporting carriers.")
page = st.sidebar.radio("Explore", ["Executive overview", "Airlines", "Airports & routes", "Disruption & trends", "Methods & data"])
st.sidebar.caption("Full calendar year 2025 · BTS Reporting Carrier data")
st.sidebar.info("Each view uses its own audited aggregate. Rankings cover the full year; monthly trends cover all carriers. Filters apply only to the table or chart they accompany.")
annual = load("annual").iloc[0]

if page == "Executive overview":
    metrics(annual)
    st.caption(f"Arrival denominator: {annual.Eligible:,.0f} completed flights with observed arrival delay. Exactly 15 minutes late is delayed.")
    month = load("month")
    st.subheader("The year in motion")
    st.plotly_chart(px.line(month, x="Group", y="On-time %", markers=True,
                            labels={"Group": "Month"}, range_y=[0, 100]), width="stretch")
    left, right = st.columns(2)
    with left:
        status = pd.DataFrame({"Status": ["Completed", "Cancelled", "Diverted"],
                               "Flights": [annual.Completed, annual.Cancelled, annual.Diverted]})
        st.plotly_chart(px.bar(status, x="Status", y="Flights", color="Status"), width="stretch")
    with right:
        st.subheader("Read the numbers carefully")
        st.write(f"{annual.Delayed:,.0f} eligible flights arrived at least 15 minutes late. "
                 f"{annual.MissingArrival:,.0f} completed flight has missing arrival delay and is excluded from punctuality.")
        st.write("Signed mean delay includes early arrivals; it is different from the average among late flights. Historical differences describe operations, not causal effects.")
    table(month.rename(columns={"Group": "Month"}), "monthly")

elif page == "Airlines":
    st.subheader("Compare reporting carriers")
    df = load("airline")
    chosen = st.multiselect("Carriers (leave empty for all)", df.Group.tolist())
    minimum = st.number_input("Minimum arrival-eligible flights", min_value=1, value=100, step=100, key="airline_min")
    if chosen:
        df = df[df.Group.isin(chosen)]
    df = df[df.Eligible >= minimum].sort_values(["On-time %", "Group"], ascending=[False, True])
    if df.empty:
        st.info("No carriers meet this selection. Reduce the minimum volume or clear the carrier filter.")
    else:
        st.plotly_chart(px.bar(df, x="Group", y="On-time %", hover_data=["Eligible", "Cancellation %"],
                              labels={"Group": "Reporting carrier code"}, range_y=[0, 100]), width="stretch")
        table(df.rename(columns={"Group": "Carrier"}), "airlines")
    st.caption("Carrier codes identify operating/reporting carriers. Routes, schedules and operating contexts differ.")

elif page == "Airports & routes":
    view = st.selectbox("View", ["Origin airports", "Destination airports", "Directed routes"])
    source = {"Origin airports": "origin", "Destination airports": "destination", "Directed routes": "route"}[view]
    df = load(source)
    if source == "route":
        parts = df.Group.str.split(" -> ", expand=True)
        df["Origin"], df["Destination"] = parts[0], parts[1]
        a, b = st.columns(2)
        origin = a.selectbox("Origin", ["All"] + sorted(df.Origin.unique().tolist()))
        destination = b.selectbox("Destination", ["All"] + sorted(df.Destination.unique().tolist()))
        if origin != "All":
            df = df[df.Origin == origin]
        if destination != "All":
            df = df[df.Destination == destination]
    else:
        search = st.text_input("Airport code contains", placeholder="For example: JFK").strip().upper()
        if search:
            df = df[df.Group.str.contains(search, regex=False)]
    a, b = st.columns(2)
    minimum = a.number_input("Minimum arrival-eligible flights", min_value=1, value=100, step=100)
    top = b.slider("Number of groups shown", 5, 50, 15, 5)
    df = df[df.Eligible >= minimum].sort_values(["Delayed 15+ %", "Group"], ascending=[False, True])
    if df.empty:
        st.info("No groups meet these filters. Lower the minimum volume or widen your selection.")
    else:
        display = df.head(top)
        st.plotly_chart(px.bar(display.sort_values("Delayed 15+ %"), x="Delayed 15+ %", y="Group",
                              orientation="h", hover_data=["Eligible", "Flights"],
                              labels={"Group": view}, range_x=[0, 100], height=max(380, len(display)*25)), width="stretch")
        st.caption(f"Showing {len(display)} of {len(df):,} qualifying groups, ordered by delay rate; ties use code order.")
        table(df.rename(columns={"Group": "Group / route"}), "airports-routes")

elif page == "Disruption & trends":
    st.subheader("Reported delay attribution")
    month = load("month")
    selected = st.selectbox("Attribution period", ["Full year"] + month.Group.tolist())
    row = annual if selected == "Full year" else month[month.Group == selected].iloc[0]
    causes = pd.DataFrame({"Category": ["Carrier", "Weather", "NAS", "Security", "Late aircraft"],
                           "Reported minutes": [row[c] for c in ["CarrierMinutes", "WeatherMinutes", "NASMinutes", "SecurityMinutes", "LateAircraftMinutes"]]})
    st.metric("Complete cause reporting among eligible late arrivals", f"{row['Cause completeness %']:.2f}%")
    st.plotly_chart(px.bar(causes, x="Category", y="Reported minutes", color="Category"), width="stretch")
    st.caption("Reported attribution among completed, arrival-eligible flights at least 15 minutes late. These categories do not establish independently verified causes.")
    st.subheader("Monthly disruption rates · all carriers")
    st.plotly_chart(px.line(month, x="Group", y=["Cancellation %", "Diversion %"], markers=True,
                            labels={"Group": "Month", "value": "Percent of reported flights", "variable": "Rate"}), width="stretch")
    dimension = st.selectbox("Operational pattern", ["Day of week", "Scheduled departure band"])
    df = load("weekday" if dimension == "Day of week" else "departure_band")
    if dimension == "Day of week":
        df["Group"] = df.Group.astype(str).map(dict(zip(map(str, range(1,8)), ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])))
    st.plotly_chart(px.bar(df, x="Group", y="On-time %", range_y=[0,100], labels={"Group": dimension}), width="stretch")
    table(df, "operational-pattern")

else:
    st.subheader("A reproducible, lightweight companion to the Power BI report")
    st.write("This app reads the committed, independently audited aggregates in data/reference. It needs no raw multi-gigabyte download, credentials or Power BI installation. It does not expose arbitrary combinations of month, airline and airport filters because those joint aggregates are not available.")
    st.markdown("**Definitions**\n\n- On time: completed, observed arrival delay below 15 minutes.\n- Cancelled and diverted rates: all reported flights in the selected aggregate.\n- Signed delay: early arrivals retain negative minutes.\n- Zero denominators produce missing rates, never zero.\n- Exactly 15 minutes late is delayed.")
    st.dataframe(pd.read_csv(ROOT / "data/reference/source_reconciliation.csv"), hide_index=True, width="stretch")
    st.link_button("Source, methods and native Power BI report", "https://github.com/Priynka-Roy/Airline-Operations-and-Flight-Delay-Analytics")
    st.link_button("Official BTS data archives", "https://transtats.bts.gov/PREZIP/")
    st.caption("Reporting Carrier coverage is not Marketing Carrier coverage or worldwide flight traffic. No causal, savings or intervention-effect claims are made.")

st.divider()
st.caption("AeroInsight · Built by Priynka Roy · Historical descriptive analytics")

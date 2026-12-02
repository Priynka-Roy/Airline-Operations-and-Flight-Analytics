# Streamlit deployment

This repository includes a self-contained Python Streamlit companion app.

## Streamlit Community Cloud settings

- Repository: `Priynka-Roy/Airline-Operations-and-Flight-Analytics`
- Branch: `main`
- Main file path: `streamlit_app.py`
- Advanced settings: Python **3.12**
- Secrets: **leave empty**; no API keys or credentials are required.

Runtime packages are pinned in the root `requirements.txt`. Keep the committed aggregate CSV files and image artifacts in the repository. Do not select `app.R`, `.pbip` or `.pbix` as the entry point.

## Run locally

```text
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m streamlit run streamlit_app.py
```

On Linux/macOS, substitute `.venv/bin/python` for `.venv\Scripts\python`.

## Validation

```text
python -m pip install -r requirements.txt -r requirements-dev.txt
python -m pytest tests/test_streamlit.py -q
```

Tests exercise all app sections, selected filters and boundary behavior. A GitHub Actions workflow runs the Python checks on Ubuntu with Python 3.12. Local tests passed on Windows with Python 3.12.11; hosted deployment was also checked in the browser.

The Streamlit app uses the full-year audited aggregates in `data/reference`, with independent carrier, airport, route and period controls. It does not provide joint carrier/month/airport filtering. The native Power BI project remains available.

## Data refresh

The app reads committed artifacts; rerun the documented original source-analysis pipeline to update results, verify the outputs, then commit the changed aggregates. There are no scheduled downloads or paid services.

Deployment instructions: https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/deploy

## Verified deployment — 2026-12-02

Live app: [AeroInsight](https://aeroinsight-priynka-roy.streamlit.app/). Both the repository and deployed app use the main branch and root streamlit_app.py. Python 3.12 is selected in Streamlit settings. No secrets were added. Local automated checks passed: 9. Hosted navigation and a representative interaction were exercised (airline carrier selection / clinical simulation).

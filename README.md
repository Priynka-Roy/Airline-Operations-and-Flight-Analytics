# AeroInsight BI

[Open the live Streamlit app](https://aeroinsight-priynka-roy.streamlit.app/)

**Airline Operational Performance & Flight Delay Intelligence** — Project 6.

A native Microsoft Power BI project using the official US BTS **Reporting Carrier** dataset for calendar year 2025. Power Query performs folder-based ETL; a star schema supports explicit DAX KPIs and five investigative report pages. This is historical descriptive BI.

[Delivery report](docs/DELIVERY_REPORT.md) · [Validation](docs/VALIDATION.md) · [Performance observations](docs/PERFORMANCE.md) · [Current status and limitations](docs/STATUS.md).

## Computed source totals

**7,001,619 reported flights**, **102,876 cancellations**, **19,258 diversions**. Arrival-eligible population: **6,879,484**; source-verified on-time rate **77.69%**. One completed flight has missing arrival delay and is excluded from punctuality, not silently counted as on time.

No source validation failures, duplicate-looking reporting keys, arrival-indicator mismatches or negative reported delay causes were found. See [business findings](docs/BUSINESS_FINDINGS.md) and [source reconciliation](data/reference/source_reconciliation.csv). The populated native model passed 240 production reconciliation, integrity and rank checks; see [validation](docs/VALIDATION.md).

## Open and reproduce

Requirements: Windows, Microsoft Power BI Desktop (developed with 2.160.1151.0), PowerShell 7; Node.js is used only to rebuild definitions/documentation, not by the Power BI report.

1. Clone this repository. Run `./scripts/download_data.ps1` in PowerShell. It retrieves all twelve official archives, extracts CSVs and records schemas, hashes, bytes and retrieval times. Keep several GB of free disk space.
2. Run `./scripts/verify_data.ps1` and `./tests/test_reference.ps1`. QA streams raw CSVs independently; it does not replace the Power Query ETL.
3. Set `pDataFolder` in Power BI to the absolute `data/raw` folder, or run `./scripts/set_data_folder.ps1 -Local` before opening. The committed default `C:/Data/AeroInsightBI/2025` is deliberately machine-neutral.
4. Open `AeroInsightBI.pbip`, apply external changes if prompted, then Refresh. Validate row counts against `data/reference/`. No API keys or private dataset are required.
5. If rebuilding visuals, run `node scripts/build_report.mjs` followed by `node scripts/enhance_report.mjs`; validate in Desktop after every external edit. These scripts extend a genuine Desktop-created PBIP; they do not manufacture a PBIX binary.
6. Read [dashboard guide](docs/DASHBOARD_GUIDE.md), [KPI definitions](docs/KPI_DEFINITIONS.md), and [deployment](docs/DEPLOYMENT.md).

Before committing a locally bound model, run `./scripts/set_data_folder.ps1` to restore the neutral source parameter. Raw data, caches, credentials and PBIX binaries are ignored. The report's import cache is not in Git; every fresh checkout requires a refresh.

## Model and calculations

`DimDate → FactFlights ← DimAirline`, with separate `DimOriginAirport` and `DimDestinationAirport` roles; single-direction, many-to-one relationships. Disconnected minimum-volume and Top-N parameters control contextual rankings. [Schema diagram](docs/DATA_MODEL.md).

34 explicit measures cover flight status, eligible punctuality, signed versus positive delay, five reported attribution categories, missingness, month-over-month comparison and volume-aware ranks. [DAX source](dax/measures.dax). Exactly 15 minutes late is delayed. Cancellation/diversion rates use all flights; arrival rates use eligible flights. Missing values remain missing.

## Report pages

Executive overview; Airline performance; Airport & route intelligence; Delay & disruption; Operational trends. Native cards, charts, tables and slicers support investigation. Two hidden helpers provide route drill-through and a punctuality tooltip. Month filtering, ranked-route filtering, route drill-through and the airport reset bookmark were exercised in Desktop. See [status](docs/STATUS.md) for verification limits.

![Populated Executive overview](screenshots/01-executive-overview.png)

[All five report screenshots and route detail](screenshots/) were captured from the populated native Desktop report.

## Project files

- `AeroInsightBI.pbip`, `AeroInsightBI.Report/`, `AeroInsightBI.SemanticModel/`: native source definitions.
- `powerquery/`: readable M transformations; `dax/`: measure inventory.
- `data/metadata/`: official retrieval evidence; `data/reference/`: independent aggregates.
- `scripts/`, `tests/`: reproducibility, source audit, fixtures and live DAX query tooling.
- `docs/`: methods, findings, KPI contracts, limitations, deployment and interview preparation.

## Scope and limitations

Reporting-carrier coverage differs from marketing-carrier summaries and global flight totals. Routes and operating contexts differ; observed differences do not prove causes. Reported attribution is not independent causal validation. No 2024 baseline, savings or implemented operational improvements are asserted.

[Official BTS archives](https://transtats.bts.gov/PREZIP/) · [2025 reporting directive](https://www.bts.gov/explore-topics-and-geography/modes/aviation/number-39-technical-directive-reporting-time) · [Microsoft PBIP documentation](https://learn.microsoft.com/en-us/power-bi/developer/projects/projects-overview). Original code: MIT; upstream government data retain their source terms.

## Streamlit web app

A Python Streamlit companion is available in `streamlit_app.py`. Deploy this repository's `main` branch on Streamlit Community Cloud, choose `streamlit_app.py` as the main file and Python 3.12 under Advanced settings. No secrets are required. See [Streamlit setup, validation and scope](docs/STREAMLIT_DEPLOYMENT.md).

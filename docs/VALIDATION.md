# Validation evidence

## Executed source checks

All twelve official 2025 Reporting Carrier ZIPs and their CSVs were retrieved and hashed. Every required column exists in every file. Independent streaming CSV reconciliation found 7,001,619 records, 6,879,485 ordinary completed records, 102,876 cancellations, 19,258 diversions and 6,879,484 arrival-eligible records. No flights were removed or sampled from the main source.

There were zero source validation failures, zero duplicate-looking reporting keys, zero mismatches between eligible arrival-delay values and their 15+ indicators, and zero negative reported cause-minute rows. One completed flight has missing arrival delay. Missingness is reported by field. All 1,534,638 late eligible arrivals have all five reported cause fields. Outliers have not been removed; formal outlier-review tables remain pending.

Duplicate-looking key: FlightDate + DOT carrier ID + reported flight number + origin ID + destination ID + scheduled departure HHMM. Records are retained regardless; the audit never silently deduplicates. Source/parsed row counts match monthly in data/reference/source_reconciliation.csv. source_manifest.csv permits exact file hash reproduction.

## Executed small known-answer tests

tests/test_reference.ps1 passed 16 checks of counts, signed/positive delays, attribution availability, denominators and quoted CSV parsing. Eight synthetic fixture flights deliberately include -10, 0, 14, 15 and 45-minute arrivals, one missing arrival, one cancellation and one diversion. They never enter the BTS dataset.

The standalone tests/fixture.dax query was actually executed on a local Power BI Analysis Services endpoint through Microsoft's official ADOMD client 19.120.1 downloaded from NuGet. Actual results in data/reference/dax_fixture_actual.json: 8 total; 5 eligible; 3 on time; 2 delayed 15+; on-time rate .6; mean signed delay 12.8; positive minutes 74; zero-denominator result BLANK. This verifies the fixture's DAX semantics, not every production measure.

## Production model validation

The native project loaded and refreshed in Desktop 2.160.1151.0. Production queries ran through Microsoft's official ADOMD client on the local read-only Analysis Services endpoint. The saved import cache was about 120 MB. Endpoint ports are ephemeral.

- scripts/validate_model.ps1: **201 checks passed**, reconciling annual, monthly and carrier metrics against independently audited CSV aggregates.
- tests/check_integrity_and_ranks.ps1: **39 checks passed** for dimensions, foreign-key coverage, independent controls, empty denominators, 14 carrier ranks and ten route rates/counts under a 1000-flight threshold.
- Dimension rows/distinct keys: dates 365/365; carriers 14/14; origins 352/352; destinations 352/352. No orphan date, carrier, origin or destination keys.
- Independent control context: minimum 500 and Top N 20 coexist without restricting each other. No-eligible punctuality returns BLANK. January previous-month rate is BLANK; February correctly compares with January.

Annual actuals: 7,001,619 flights; 102,876 cancellations; 19,258 diversions; 6,879,484 eligible arrivals; 5,344,846 on time; 1,534,638 delayed 15+; on-time rate 0.7769254205693334; mean signed delay 8.504503680799315 minutes; positive minutes 118,781,929.

Actual DAX outputs are in data/reference/dax_*_actual.json; check-by-check evidence is in model_reconciliation.csv and integrity_and_rank_checks.csv. Both production suites passed again after the model was closed and reopened.

## Native interaction evidence

All five primary pages rendered populated values. Airport month selection changed total flights from 7,001,619 to January's 539,747; Reset airports restored the annual total. The corrected reset state targets only slicers and preserves route visual filtering. Route drill-through opened ABE → BNA with 67 flights and matching filtered monthly charts. Top-N rows now use an explicit nonblank measure filter and rank ordering; merely showing a blank Top-N measure beside populated counts was insufficient.

Authentic screenshots of the five pages and drill-through are in screenshots/. Tooltip hover, conditional cell colors, all other page resets and controlled refresh/latency benchmarks remain unverified. No public Service deployment is claimed. Plugin offline review ran locally; its heuristic readiness scores are not independent certification and were not substituted for the executed production tests.

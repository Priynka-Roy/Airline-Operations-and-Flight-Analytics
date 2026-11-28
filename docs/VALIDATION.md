# Validation evidence

## Executed source checks

All twelve official 2025 Reporting Carrier ZIPs and their CSVs were retrieved and hashed. Every required column exists in every file. Independent streaming CSV reconciliation found 7,001,619 records, 6,879,485 ordinary completed records, 102,876 cancellations, 19,258 diversions and 6,879,484 arrival-eligible records. No flights were removed or sampled from the main source.

There were zero source validation failures, zero duplicate-looking reporting keys, zero mismatches between eligible arrival-delay values and their 15+ indicators, and zero negative reported cause-minute rows. One completed flight has missing arrival delay. Missingness is reported by field. All 1,534,638 late eligible arrivals have all five reported cause fields. Outliers have not been removed; formal outlier-review tables remain pending.

Duplicate-looking key: FlightDate + DOT carrier ID + reported flight number + origin ID + destination ID + scheduled departure HHMM. Records are retained regardless; the audit never silently deduplicates. Source/parsed row counts match monthly in data/reference/source_reconciliation.csv. source_manifest.csv permits exact file hash reproduction.

## Executed small known-answer tests

tests/test_reference.ps1 passed 16 checks of counts, signed/positive delays, attribution availability, denominators and quoted CSV parsing. Eight synthetic fixture flights deliberately include -10, 0, 14, 15 and 45-minute arrivals, one missing arrival, one cancellation and one diversion. They never enter the BTS dataset.

The standalone tests/fixture.dax query was actually executed on a local Power BI Analysis Services endpoint through Microsoft's official ADOMD client 19.120.1 downloaded from NuGet. Actual results in data/reference/dax_fixture_actual.json: 8 total; 5 eligible; 3 on time; 2 delayed 15+; on-time rate .6; mean signed delay 12.8; positive minutes 74; zero-denominator result BLANK. This verifies the fixture's DAX semantics, not every production measure.

## Native model status

The starting PBIP was saved by Power BI Desktop 2.160.1151.0, using native TMDL/PBIR. The externally edited star model, measures and primary report pages loaded into Desktop. A full Power Query refresh was initiated through the ribbon. Subsequent native window captures became entirely black, blocking visual inspection and completion of the refresh workflow. The latest annual DAX query returned BLANK for all model measures: **the full-data model is not yet certified as refreshed or reconciled**. These blanks are not zero flights and do not invalidate the independent source totals.

The built-in plugin's default ADOMD discovery did not support the protected Store installation's client assembly. Downloading Microsoft's official NuGet ADOMD package enabled read-only queries. Multiple Desktop endpoints were detected and tested only to identify the AeroInsight model; the initial endpoint was empty. Local endpoint numbers are ephemeral and not reusable configuration.

## Remaining release gates

Restore the visible Desktop window, apply the latest definitions (including independent threshold/Top-N tables), complete Refresh and inspect any error details. Run tests/annual.dax on the refreshed model and compare every numerator, denominator, signed/positive sum and cause sum to annual_reference.csv. Require exact counts and tolerance 1e-6 for numeric sums.

Then compare monthly totals and carrier totals; test January previous-month BLANK, February versus January and explicit month filtering. Exercise carrier and route ranks under multiple filters and independent parameter choices. Check zero-eligible contexts, dimension uniqueness, foreign-key coverage, cross-filtering, drill-through, tooltips and reset behavior. Measure refresh time, import cache size and representative visual response times. Capture screenshots only after real values render. No live report screenshot or performance certification is claimed while these gates remain open.

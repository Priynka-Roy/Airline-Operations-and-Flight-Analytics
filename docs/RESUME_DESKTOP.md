# Resume Desktop validation

The saved native project and all full-year raw data are present. Restore the AeroInsightBI Desktop window and keep Windows unlocked; screen capture became black during the first refresh.

1. From this project root, run `node scripts/build_project.mjs --local` and `node scripts/build_report.mjs`. This binds the raw folder locally and includes the independent Top-N control correction.
2. In AeroInsightBI.pbip, choose **Apply external changes** if shown. Refresh from Home. Inspect the full dialog, including any data-source, validation or privacy error, rather than accepting a blank report.
3. Confirm FactFlights = **7,001,619 rows**, arrival eligible = **6,879,484**, cancellations = **102,876**, diversions = **19,258**. On-time arrivals = **5,344,846**. Require all four dimension relationships and all expected tables to load.
4. Discover the current local model port using the plugin's Get-PowerBIDesktopLiveConnection.ps1. Ports can change on every Desktop reload; select the AeroInsight model explicitly. Run `./scripts/install_validation_client.ps1` to retrieve Microsoft's pinned official ADOMD package, then `./scripts/validate_model.ps1 -Port <current-port>` for exact annual/monthly comparisons. Run tests/carriers.dax as well and compare carrier_reference.csv.
5. Check the first five primary pages, independent threshold/Top-N slicers, page filters, rates with no eligible flights, chronological month/weekday sorting and January's blank previous-month result. Complete drill-through, tooltips, bookmarks and conditional formatting before calling those interactions implemented.
6. Record elapsed refresh time, cache/file size and representative visual query duration. Save genuine screenshots only after values render. Export a genuine PBIX through Save As if practical; it remains outside Git.
7. Save the native project, restore the neutral source parameter with `node scripts/build_project.mjs` before source publication, and review source changes for private paths or credentials. An unprocessed fresh checkout requires a parameter change and refresh.

Public Power BI Service publication still requires the user's approval of the completed report and underlying data, plus verified license/workspace/tenant eligibility. No public embed code has been created.

# Open and validate the native project

1. Download/verify all twelve official sources with scripts/download_data.ps1 and scripts/verify_data.ps1.
2. Run ./scripts/set_data_folder.ps1 -Local to bind only pDataFolder to this checkout's data/raw. This preserves Desktop-generated metadata. Open AeroInsightBI.pbip; a new checkout needs Refresh because the cache is ignored.
3. Check annual totals: 7,001,619 flights; 6,879,484 eligible; 102,876 cancelled; 19,258 diverted; 5,344,846 on time. Seven tables and four dimension relationships must load.
4. Discover the current AeroInsight endpoint with the plugin's Get-PowerBIDesktopLiveConnection.ps1. Run scripts/install_validation_client.ps1 once, then scripts/validate_model.ps1 -Port <port> and tests/check_integrity_and_ranks.ps1 -Port <port>. The baseline passed all 240 checks.
5. The five primary pages are followed by two hidden helper pages in Desktop authoring. Right-click a route → Drill through → Route detail. Reset buttons require Ctrl-click in Desktop; saved bookmarks can also be invoked in View → Bookmarks. Slicer erasers clear individual selections.
6. Save in Desktop, then run ./scripts/set_data_folder.ps1 before committing to restore the neutral path. Do not rerun the model generator merely to change a parameter. Report generators deliberately replace visual customizations and require renewed Desktop checks.

See STATUS.md for observed interactions and remaining visual/deployment checks. Public Power BI Service publication still requires approval plus verified license/workspace/tenant eligibility.

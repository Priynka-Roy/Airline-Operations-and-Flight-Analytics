# Project 6 implementation status

Verified 2026-11-29. AeroInsight BI is an independent native Power BI project. Previous projects and the existing Vercel portfolio are untouched.

## Completed and observed

- Genuine Desktop-created PBIP, TMDL semantic model and PBIR report; developed in Power BI Desktop 2.160.1151.0.
- Twelve official 2025 BTS reporting-carrier archives retrieved, extracted, schema-checked and SHA256-hashed. The production import contains all 7,001,619 records.
- Seven tables: flight fact, four dimensions and two independent parameter tables. 34 explicit measures; five primary pages plus hidden route-detail and tooltip helpers.
- 201 annual/monthly/carrier reconciliation checks and 39 integrity/control/rank checks passed against the production model. Sixteen reference checks and eight standalone DAX fixture outputs also passed.
- Populated native charts, cards and tables inspected across all five primary pages. Genuine screenshots saved in screenshots/.
- January filtering changed airport totals to 539,747 flights. Reset airports restored 7,001,619 and retained the Top-N visual filter. Route right-click → Drill through → Route detail retained the selected ABE → BNA context and its 67 flights.
- A visual-filter defect found during UI review was corrected: route rows now require nonblank Top Route Delay % and sort by disruption rank.
- Public GitHub repository created and initial source pushed after explicit approval. This update adds native-save metadata, production validation and screenshots.

## Limits and remaining deployment work

- Tooltip bindings, conditional-format definitions and all five reset buttons/bookmarks are present. Only the airport reset bookmark has a direct interaction test; tooltip hover and conditional cell colors have not received visual sign-off.
- Import cache was approximately 120 MB. Nine read-only local DAX timings ranged from 60.97 to 270.25 ms in an existing session; see PERFORMANCE.md. No controlled full-refresh or visual-rendering benchmark was recorded.
- Genuine populated AeroInsightBI.pbix was exported through Desktop Save As (120,185,111 bytes at initial export). It remains local and ignored by Git. Carrier-bar cross-filtering was also observed and annual context restored before saving.
- Power BI Service eligibility was attempted read-only: the existing Service tab was found, but browser control timed out twice. License, workspace permissions and tenant Publish-to-web eligibility remain unverified. No Service report or public embed was published; publication requires separate user approval.

The former blank-model and black-screen blockers were resolved. See VALIDATION.md for evidence and RESUME_DESKTOP.md for reopening instructions.

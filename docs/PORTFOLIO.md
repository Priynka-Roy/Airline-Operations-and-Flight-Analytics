# Future portfolio entry — Project 6

Title: AeroInsight BI

Subtitle: Airline Operational Performance & Flight Delay Intelligence

Short description: Historical airline operations BI in Microsoft Power BI, with official 2025 BTS reporting-carrier data, explicit punctuality denominators, Power Query ETL and source-backed validation.

Verified highlights:
- Retrieved and audited twelve official monthly files containing 7,001,619 reported flight records, with source URLs, SHA256 hashes and monthly reconciliation.
- Identified and retained one completed record with missing arrival delay while excluding it from ordinary punctuality KPIs.
- Executed known-answer reference tests and an eight-row DAX edge-case fixture on the local Power BI engine.

Implementation highlights (native report verification pending): TMDL star model; 33 explicit DAX measures; five PBIR report pages; volume-aware carrier and directed-route rankings; separate origin/destination dimensions.

Tags: Power BI, Power Query M, DAX, ETL, Star Schema, BTS, Aviation Analytics, Data Quality, PBIP, TMDL, PBIR.

Case study: Airline performance comparisons depend on more than selecting a delay column. This project separates reported flight volume, ordinary completed arrivals, cancellation/diversion outcomes and missing observations. A complete 2025 source audit establishes independently reproducible counts, while Power Query and DAX encode the same business contract for interactive analysis. Seasonal, airline and route summaries support investigation without claiming causal benefits. The native report remains a release candidate until full-data refresh, production-measure reconciliation and interaction checks are complete.

Created GitHub repository: https://github.com/Priynka-Roy/Airline-Operations-and-Flight-Delay-Analytics . Source push is blocked pending explicit user approval after automatic review rejected it. Native report refresh certification remains pending.

Power BI public URL: null. Authentic populated report screenshots: pending. No unsupported Live Demo button. Do not modify the existing portfolio as part of this implementation.

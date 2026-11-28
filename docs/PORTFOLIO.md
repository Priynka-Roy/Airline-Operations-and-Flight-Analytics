# Future portfolio entry — Project 6

Title: AeroInsight BI

Subtitle: Airline Operational Performance & Flight Delay Intelligence

Short description: Historical airline operations BI in Microsoft Power BI, with official 2025 BTS reporting-carrier data, explicit punctuality denominators, Power Query ETL and source-backed validation.

Verified highlights:
- Retrieved and audited twelve official monthly files containing 7,001,619 reported flight records, with source URLs, SHA256 hashes and monthly reconciliation.
- Identified and retained one completed record with missing arrival delay while excluding it from ordinary punctuality KPIs.
- Executed known-answer reference tests and an eight-row DAX edge-case fixture on the local Power BI engine.

Implementation highlights (full-data model validated): TMDL star model; 34 explicit DAX measures; five PBIR report pages; volume-aware carrier and directed-route rankings; separate origin/destination dimensions.

Tags: Power BI, Power Query M, DAX, ETL, Star Schema, BTS, Aviation Analytics, Data Quality, PBIP, TMDL, PBIR.

Case study: Airline performance comparisons depend on more than selecting a delay column. This project separates reported flight volume, ordinary completed arrivals, cancellation/diversion outcomes and missing observations. A complete 2025 source audit establishes independently reproducible counts, while Power Query and DAX encode the same business contract for interactive analysis. Seasonal, airline and route summaries support investigation without claiming causal benefits. The full-data native model passed 240 production checks; the five populated pages and route drill-through have genuine Desktop screenshots. Some visual behavior checks and public Service deployment remain pending.

Created GitHub repository: https://github.com/Priynka-Roy/Airline-Operations-and-Flight-Delay-Analytics . Initial source push succeeded after explicit approval. Full-data model refresh and reconciliation completed.

Power BI public URL: null. Authentic populated report screenshots: screenshots/. No unsupported Live Demo button. Do not modify the existing portfolio as part of this implementation.

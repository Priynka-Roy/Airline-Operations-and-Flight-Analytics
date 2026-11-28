# AeroInsight BI interview guide

## 30 seconds

AeroInsight BI investigates historical US airline punctuality with official BTS reporting-carrier data. It uses Power Query for ETL, a role-playing-airport star schema, and explicit DAX measures with carefully defined arrival eligibility. The report compares carriers, airports, directed routes and time patterns while showing volume and disruption context.

## 60 seconds

The project addresses a common BI problem: rates can be misleading when cancellations, diversions and missing arrivals are handled inconsistently. I define arrival-eligible flights separately from all reported flights, retain early arrivals as negative signed delay, and classify exactly fifteen minutes late as delayed. Monthly files are tracked with source URLs and hashes. Power Query prepares a flight fact and dimensions; DAX responds to the report's date, carrier and airport filters. An independent streaming audit and small known-answer examples provide reference totals. Five report pages support descriptive investigation, without claiming causal operational improvements.

## Technical discussion

**Why Power BI and BTS?** Power BI combines repeatable ETL, semantic modeling and business-facing interaction. BTS supplies official historical flight records with documented operational definitions.

**ETL / Power Query / M?** ETL extracts source files, transforms and validates them, then loads model tables. Power Query is the preparation engine; M expresses those steps. Staging queries are not loaded as redundant fact tables.

**Why a star schema?** A fact stores one flight record and additive components; dimensions describe date, carrier and airport context. Single-direction relationships make filters predictable. Separate airport roles avoid ambiguous origin/destination filtering.

**Filter versus row context?** A slicer establishes filter context for measures. Iterators introduce row context. CALCULATE changes filter context and can transition row context when used within an iterator. A calculated column is stored per row at refresh; a measure evaluates under query filters.

**Why DIVIDE and explicit measures?** DIVIDE handles empty denominators as blank. Explicit measures establish a reusable contract instead of relying on implicit aggregation that may change by visual.

**Missing values and cancellations?** Missing arrival delay stays blank. Cancelled/diverted records remain in the fact for disruption KPIs but leave ordinary punctuality denominators. Completed records with missing arrival delay are separately counted.

**On-time rule?** Arrival delay below fifteen minutes, including negative values. Exactly fifteen is delayed. Reported causes and signed or positive minutes have distinct populations and units.

**Why volume-aware ranks?** Small routes can have unstable rates; large carriers naturally have more delayed flights. Display rates and eligible volumes together, use a documented threshold, and preserve the selected filter context with ALLSELECTED.

**What are drill-through and slicers?** Drill-through passes selected context to a detail page; slicers filter related model tables. A page specification is not proof that drill-through was configured and tested; consult validation evidence.

**Validation?** Trace hashes and raw row counts, independently compute reference numerators/denominators, test edge cases, then compare real DAX outputs and exercise visuals in Desktop. Distinguish executed checks from pending checks.

**Real airline improvements?** First agree KPI ownership, source freshness and access rules, validate operating populations, test refresh and response times, then investigate patterns with operational specialists. This portfolio does not assert employment experience, actual interventions or savings.

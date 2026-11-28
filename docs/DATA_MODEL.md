# Star schema

```mermaid
erDiagram
    DimDate ||--o{ FactFlights : FlightDate
    DimAirline ||--o{ FactFlights : DOT_ID_Reporting_Airline
    DimOriginAirport ||--o{ FactFlights : OriginAirportID
    DimDestinationAirport ||--o{ FactFlights : DestAirportID
```

FactFlights grain: one retained reporting-carrier flight record. All four relationships are active, many-to-one from fact to dimensions, with single-direction dimension-to-fact filtering. Origin and destination are separate role-playing airport dimensions. No bidirectional or many-to-many relationships are introduced. The Controls configuration is disconnected and used only by ranking measures.

DimDate spans 2025-01-01 to 2025-12-31, has a unique Date key and Time data category. Month sorts by MonthNumber; DayOfWeek sorts Monday–Sunday by DayOfWeekNumber. Automatic date/time is disabled. Missing prior-year dates intentionally prevent invented 2024 comparisons; January previous-month rates remain blank.

Technical dimension IDs and fact eligibility flags are hidden. Explicit measures have formats and display folders; high-cardinality route/flight identifiers are not placed on default charts. See dax/measure_inventory.json for the complete executable inventory. No RLS is introduced for this all-public portfolio dataset; public publication still requires explicit approval of the finished report.

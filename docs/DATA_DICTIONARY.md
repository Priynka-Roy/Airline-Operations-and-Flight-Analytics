# Field dictionary

The actual headers are archived per month in data/metadata. Exact field names are validated in every CSV before concatenation.

| Group | Fields and interpretation |
|---|---|
| Dates | FlightDate (local scheduled flight date); Year, Quarter, Month, DayOfWeek (BTS weekday codes) |
| Reporting carrier | Reporting_Airline (reported code), DOT_ID_Reporting_Airline (stable dimension key), Flight_Number_Reporting_Airline (identifier stored as text) |
| Origin | Origin airport code, OriginAirportID, OriginCityName |
| Destination | Dest airport code, DestAirportID, DestCityName |
| Local clock | CRSDepTime/CRSArrTime scheduled HHMM; DepTime/ArrTime actual HHMM; 2400 handled as midnight for departure bands |
| Delays | DepDelay/ArrDelay signed minutes; DepDel15/ArrDel15 binary indicators at >=15 minutes |
| Disruptions | Cancelled, Diverted binary flags; CancellationCode A carrier, B weather, C NAS, D security |
| Reported attribution | CarrierDelay, WeatherDelay, NASDelay, SecurityDelay, LateAircraftDelay, minutes; applicability depends on reporting conditions |
| Other | Distance (miles), AirTime (minutes) |

Negative signed delays represent early operations and are retained. HHMM values are never subtracted as minutes; time zones differ between airports. Tail number and diversion-airport details exist upstream but are not required by this model and are not loaded. Carrier code is displayed rather than an invented full airline name. Labels are checked for uniqueness by dimension ID; ambiguity must fail rather than select an arbitrary label.

Derived fields: IsValidRecord, IsCompleted, IsArrivalEligible, PositiveArrivalDelay, FlightStatus, IsCauseEligible, HasCompleteCauseData, Route (directed origin -> destination), DepartureTimeBand and SourceFile. Technical flags and keys are hidden. See powerquery/FactFlights.pq for exact derivations.

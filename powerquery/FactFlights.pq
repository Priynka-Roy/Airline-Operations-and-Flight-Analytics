let
    Source = RawFlights,
    Quality = Table.AddColumn(Source,"IsValidRecord",each [FlightDate]<>null and Date.Year([FlightDate])=2025 and List.Contains({0,1},[Cancelled]) and List.Contains({0,1},[Diverted]) and [OriginAirportID]<>null and [DestAirportID]<>null and [OriginAirportID]>0 and [DestAirportID]>0 and [Distance]<>null and [Distance]>0 and [Reporting_Airline]<>null and [Origin]<>null and [Dest]<>null,type logical),
    Completed = Table.AddColumn(Quality,"IsCompleted",each [Cancelled]=0 and [Diverted]=0,type logical),
    Eligible = Table.AddColumn(Completed,"IsArrivalEligible",each [IsValidRecord] and [IsCompleted] and [ArrDelay]<>null,type logical),
    Positive = Table.AddColumn(Eligible,"PositiveArrivalDelay",each if [IsArrivalEligible] then List.Max({0,[ArrDelay]}) else null,type number),
    Status = Table.AddColumn(Positive,"FlightStatus",each if [Cancelled]=1 then "Cancelled" else if [Diverted]=1 then "Diverted" else if [IsCompleted] then "Completed" else "Invalid status",type text),
    CauseEligible = Table.AddColumn(Status,"IsCauseEligible",each [IsArrivalEligible] and [ArrDelay]>=15,type logical),
    CauseComplete = Table.AddColumn(CauseEligible,"HasCompleteCauseData",each [IsCauseEligible] and List.NonNullCount({[CarrierDelay],[WeatherDelay],[NASDelay],[SecurityDelay],[LateAircraftDelay]})=5,type logical),
    Route = Table.AddColumn(CauseComplete,"Route",each [Origin] & " -> " & [Dest],type text),
    TimeBand = Table.AddColumn(Route,"DepartureTimeBand",each if [CRSDepTime]=null then "Unknown" else if [CRSDepTime]=2400 or [CRSDepTime]<600 then "00-05" else if [CRSDepTime]<1200 then "06-11" else if [CRSDepTime]<1800 then "12-17" else "18-23",type text),
    Fact = Table.RemoveColumns(TimeBand,{"OriginCityName","DestCityName","Year","Quarter","Month","DayOfWeek"})
in
    Fact

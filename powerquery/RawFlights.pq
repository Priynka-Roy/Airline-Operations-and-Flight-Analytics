let
    Files = Table.SelectRows(Folder.Files(pDataFolder), each Text.Lower([Extension]) = ".csv" and Text.StartsWith([Name], "On_Time_Reporting_Carrier_On_Time_Performance_(1987_present)_2025_")),
    CheckedFiles = if Table.RowCount(Files) <> 12 then error "Exactly twelve 2025 Reporting Carrier monthly CSV files are required." else Files,
    Required = {"FlightDate","Year","Quarter","Month","DayOfWeek","Reporting_Airline","DOT_ID_Reporting_Airline","Flight_Number_Reporting_Airline","Origin","OriginAirportID","OriginCityName","Dest","DestAirportID","DestCityName","CRSDepTime","CRSArrTime","DepTime","ArrTime","DepDelay","ArrDelay","DepDel15","ArrDel15","Cancelled","CancellationCode","Diverted","CarrierDelay","WeatherDelay","NASDelay","SecurityDelay","LateAircraftDelay","Distance","AirTime"},
    ReadFile = (content as binary, name as text) as table =>
        let
            Csv = Table.PromoteHeaders(Csv.Document(content,[Delimiter=",",Encoding=65001,QuoteStyle=QuoteStyle.Csv]),[PromoteAllScalars=true]),
            Missing = List.Difference(Required,Table.ColumnNames(Csv)),
            Selected = if List.Count(Missing)>0 then error (name & ": missing " & Text.Combine(Missing,", ")) else Table.SelectColumns(Csv,Required),
            Nulls = Table.ReplaceValue(Selected,"",null,Replacer.ReplaceValue,Required),
            WithSource = Table.AddColumn(Nulls,"SourceFile",each name,type text)
        in WithSource,
    Combined = Table.Combine(List.Transform(Table.ToRecords(CheckedFiles),each ReadFile([Content],[Name]))),
    Numeric = List.Difference(Required,{"FlightDate","Reporting_Airline","Flight_Number_Reporting_Airline","Origin","OriginCityName","Dest","DestCityName","CancellationCode"}),
    Typed = Table.TransformColumnTypes(Combined,List.Transform(Numeric,each {_,type number}) & {{"FlightDate",type date}},"en-US"),
    Standardized = Table.TransformColumns(Typed,List.Transform({"Reporting_Airline","Origin","Dest"},each {_,(x)=>if x=null then null else Text.Upper(Text.Trim(x)),type text}))
in
    Standardized

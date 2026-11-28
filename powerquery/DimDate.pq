let
    Dates=Table.FromList(List.Dates(#date(2025,1,1),365,#duration(1,0,0,0)),Splitter.SplitByNothing(),{"Date"}),
    Typed=Table.TransformColumnTypes(Dates,{{"Date",type date}}),
    Y=Table.AddColumn(Typed,"Year",each Date.Year([Date]),Int64.Type),
    Q=Table.AddColumn(Y,"Quarter",each "Q" & Text.From(Date.QuarterOfYear([Date])),type text),
    MN=Table.AddColumn(Q,"MonthNumber",each Date.Month([Date]),Int64.Type),
    M=Table.AddColumn(MN,"Month",each Date.MonthName([Date],"en-US"),type text),
    MY=Table.AddColumn(M,"MonthYear",each Date.ToText([Date],"yyyy-MM","en-US"),type text),
    D=Table.AddColumn(MY,"DayOfWeekNumber",each Date.DayOfWeek([Date],Day.Monday)+1,Int64.Type),
    DN=Table.AddColumn(D,"DayOfWeek",each Date.DayOfWeekName([Date],"en-US"),type text),
    W=Table.AddColumn(DN,"IsWeekend",each [DayOfWeekNumber]>=6,type logical)
in W

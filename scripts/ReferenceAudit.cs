using System;
using System.IO;
using System.Linq;
using System.Globalization;
using System.Collections.Generic;
public static class ReferenceAudit {
 public static string[] Parse(string line) {
  var fields=new List<string>(); var b=new System.Text.StringBuilder(); bool q=false;
  for(int i=0;i<line.Length;i++){char c=line[i]; if(c=='"'){if(q&&i+1<line.Length&&line[i+1]=='"'){b.Append('"');i++;}else q=!q;}else if(c==','&&!q){fields.Add(b.ToString());b.Clear();}else b.Append(c);}
  fields.Add(b.ToString()); return fields.ToArray();
 }
 static string Q(object x){return "\""+Convert.ToString(x,CultureInfo.InvariantCulture).Replace("\"","\"\"")+"\"";}
 static double? N(string v){double n;return double.TryParse(v,NumberStyles.Float,CultureInfo.InvariantCulture,out n)?n:(double?)null;}
 public class Metric {
  public long Flights,Completed,Cancelled,Diverted,Eligible,OnTime,Delayed,MissingArrival,PositiveFlights;
  public double SignedMinutes,PositiveMinutes,Carrier,Weather,NAS,Security,LateAircraft;
  public long CauseEligible,CauseComplete;
  public void Add(double? cancel,double? divert,double? delay,double?[] causes){
   Flights++;if(cancel==1)Cancelled++;if(divert==1)Diverted++;
   if(cancel==0&&divert==0){Completed++;if(delay.HasValue){Eligible++;SignedMinutes+=delay.Value;PositiveMinutes+=Math.Max(0,delay.Value);if(delay.Value>0)PositiveFlights++;if(delay.Value<15)OnTime++;else {Delayed++;CauseEligible++;if(causes.All(x=>x.HasValue))CauseComplete++;Carrier+=causes[0]??0;Weather+=causes[1]??0;NAS+=causes[2]??0;Security+=causes[3]??0;LateAircraft+=causes[4]??0;}}else MissingArrival++;}
  }
  public object[] Values(){return new object[]{Flights,Completed,Cancelled,Diverted,Eligible,OnTime,Delayed,MissingArrival,SignedMinutes,PositiveMinutes,PositiveFlights,Carrier,Weather,NAS,Security,LateAircraft,CauseEligible,CauseComplete};}
 }
 public static void Run(string raw,string output){
  Directory.CreateDirectory(output);var groups=new Dictionary<string,Dictionary<string,Metric>>();
  foreach(var g in new[]{"month","airline","origin","destination","route","weekday","departure_band"})groups[g]=new Dictionary<string,Metric>();
  var missing=new Dictionary<string,long>();var audits=new List<string>();var total=new Metric();
  long rows=0,invalid=0,duplicates=0,indicatorMismatch=0,categoryNegative=0;
  string[] required={"Year","Quarter","Month","DayOfWeek","FlightDate","Reporting_Airline","DOT_ID_Reporting_Airline","Flight_Number_Reporting_Airline","Origin","OriginAirportID","OriginCityName","Dest","DestAirportID","DestCityName","CRSDepTime","CRSArrTime","DepTime","ArrTime","DepDelay","ArrDelay","DepDel15","ArrDel15","Cancelled","CancellationCode","Diverted","CarrierDelay","WeatherDelay","NASDelay","SecurityDelay","LateAircraftDelay","Distance","AirTime"};
  using(var sample=new StreamWriter(Path.Combine(output,"real_sample.csv"))){sample.WriteLine(string.Join(",",required.Select(Q)));
   foreach(string path in Directory.GetFiles(raw,"*.csv").OrderBy(x=>x)){
    var keys=new HashSet<string>();long before=rows,dups=0,bad=0;var monthly=new Metric();
    using(var r=new StreamReader(path)){
     var header=Parse(r.ReadLine());var h=header.Select((s,i)=>new {s,i}).ToDictionary(x=>x.s,x=>x.i);
     foreach(string c in required)if(!h.ContainsKey(c))throw new Exception("Missing column "+c+" in "+path);
     string line;while((line=r.ReadLine())!=null){if(line.Length==0)continue;var a=Parse(line);if(a.Length!=header.Length)throw new Exception("Malformed CSV row");rows++;
      Func<string,string> S=c=>a[h[c]];Func<string,double?> D=c=>N(S(c));
      foreach(string c in required){if(S(c)==""){if(!missing.ContainsKey(c))missing[c]=0;missing[c]++;}}
      DateTime date;bool ok=DateTime.TryParse(S("FlightDate"),CultureInfo.InvariantCulture,DateTimeStyles.None,out date)&&date.Year==2025;
      var cancel=D("Cancelled");var divert=D("Diverted");var delay=D("ArrDelay");var flag=D("ArrDel15");
      ok=ok&&(cancel==0||cancel==1)&&(divert==0||divert==1)&&D("OriginAirportID")>0&&D("DestAirportID")>0&&D("Distance")>0&&!string.IsNullOrWhiteSpace(S("Reporting_Airline"))&&!string.IsNullOrWhiteSpace(S("Origin"))&&!string.IsNullOrWhiteSpace(S("Dest"));
      if(!ok){invalid++;bad++;}
      if(flag.HasValue&&flag!=0&&flag!=1){invalid++;bad++;}
      if(cancel==0&&divert==0&&delay.HasValue&&flag.HasValue&&flag!=(delay.Value>=15?1:0))indicatorMismatch++;
      var causes=new[]{D("CarrierDelay"),D("WeatherDelay"),D("NASDelay"),D("SecurityDelay"),D("LateAircraftDelay")};if(causes.Any(x=>x<0))categoryNegative++;
      string key=string.Join("|",new[]{S("FlightDate"),S("DOT_ID_Reporting_Airline"),S("Flight_Number_Reporting_Airline"),S("OriginAirportID"),S("DestAirportID"),S("CRSDepTime")});if(!keys.Add(key)){duplicates++;dups++;}
      total.Add(cancel,divert,delay,causes);monthly.Add(cancel,divert,delay,causes);
      double? hhmm=D("CRSDepTime");string band=!hhmm.HasValue?"Unknown":hhmm==2400?"00-05":hhmm<600?"00-05":hhmm<1200?"06-11":hhmm<1800?"12-17":"18-23";
      string[] values={date.ToString("yyyy-MM"),S("Reporting_Airline"),S("Origin"),S("Dest"),S("Origin")+" -> "+S("Dest"),S("DayOfWeek"),band};int j=0;
      foreach(var g in groups){string k=values[j++];if(!g.Value.ContainsKey(k))g.Value[k]=new Metric();g.Value[k].Add(cancel,divert,delay,causes);}
      if(rows-before<=10)sample.WriteLine(string.Join(",",required.Select(c=>Q(S(c)))));
     }
    }
    audits.Add(string.Join(",",new object[]{Q(Path.GetFileName(path)),rows-before,rows-before,bad,dups,monthly.Cancelled,monthly.Diverted,monthly.Completed,monthly.Eligible,monthly.MissingArrival}));
    Console.WriteLine("Audited "+Path.GetFileName(path)+": "+(rows-before));
   }
  }
  string columns="Flights,Completed,Cancelled,Diverted,Eligible,OnTime,Delayed,MissingArrival,SignedMinutes,PositiveMinutes,PositiveFlights,CarrierMinutes,WeatherMinutes,NASMinutes,SecurityMinutes,LateAircraftMinutes,CauseEligible,CauseComplete";
  File.WriteAllLines(Path.Combine(output,"annual_reference.csv"),new[]{columns,string.Join(",",total.Values().Select(Q))});
  foreach(var g in groups)File.WriteAllLines(Path.Combine(output,g.Key+"_reference.csv"),new[]{"Group,"+columns}.Concat(g.Value.OrderBy(x=>x.Key).Select(x=>Q(x.Key)+","+string.Join(",",x.Value.Values().Select(Q)))));
  File.WriteAllLines(Path.Combine(output,"source_reconciliation.csv"),new[]{"SourceFile,RawRows,ParsedRows,ValidationFailures,DuplicateLookingRows,Cancelled,Diverted,Completed,ArrivalEligible,MissingArrivalCompleted"}.Concat(audits));
  File.WriteAllLines(Path.Combine(output,"missingness.csv"),new[]{"Field,MissingRows"}.Concat(required.Select(c=>Q(c)+","+(missing.ContainsKey(c)?missing[c]:0))));
  File.WriteAllLines(Path.Combine(output,"audit_flags.csv"),new[]{"Metric,Count","Rows,"+rows,"ValidationFailures,"+invalid,"DuplicateLookingRows,"+duplicates,"ArrivalIndicatorMismatch,"+indicatorMismatch,"NegativeCauseRows,"+categoryNegative});
 }
}

import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd();
const write=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s);};
const json=(p,o)=>write(p,JSON.stringify(o,null,2)+'\n');
const model='AeroInsightBI.SemanticModel/definition';
const read=p=>fs.readFileSync(p,'utf8');
const local=process.argv.includes('--local');
const dataFolder=local?path.join(root,'data/raw').replaceAll('\\','/'):'C:/Data/AeroInsightBI/2025';
const expr=(name,m)=>`expression ${name} =\n${m.split('\n').map(x=>'\t\t'+x).join('\n')}\n\n`;
write(model+'/expressions.tmdl',expr('pDataFolder',`"${dataFolder}" meta [IsParameterQuery=true, Type="Text", IsParameterQueryRequired=true]`)+expr('RawFlights',read('powerquery/RawFlights.pq')));
const sources={FactFlights:read('powerquery/FactFlights.pq'),DimDate:read('powerquery/DimDate.pq'),
DimAirline:'let S=Table.SelectColumns(RawFlights,{"DOT_ID_Reporting_Airline","Reporting_Airline"}), D=Table.Distinct(S), Checked=if Table.RowCount(D)<>Table.RowCount(Table.Distinct(D,{"DOT_ID_Reporting_Airline"})) then error "Ambiguous airline labels" else D in Checked',
DimOriginAirport:'let S=Table.SelectColumns(RawFlights,{"OriginAirportID","Origin","OriginCityName"}), D=Table.Distinct(S), Checked=if Table.RowCount(D)<>Table.RowCount(Table.Distinct(D,{"OriginAirportID"})) then error "Ambiguous origin labels" else D in Checked',
DimDestinationAirport:'let S=Table.SelectColumns(RawFlights,{"DestAirportID","Dest","DestCityName"}), D=Table.Distinct(S), Checked=if Table.RowCount(D)<>Table.RowCount(Table.Distinct(D,{"DestAirportID"})) then error "Ambiguous destination labels" else D in Checked',
Controls:'#table(type table [MinimumFlights=Int64.Type],{{100},{500},{1000},{5000}})',
TopNChoice:'#table(type table [TopN=Int64.Type],{{5},{10},{15},{20}})'};
const fields={FactFlights:{FlightDate:'dateTime',Reporting_Airline:'string',DOT_ID_Reporting_Airline:'int64',Flight_Number_Reporting_Airline:'string',Origin:'string',OriginAirportID:'int64',Dest:'string',DestAirportID:'int64',CRSDepTime:'int64',CRSArrTime:'int64',DepTime:'int64',ArrTime:'int64',DepDelay:'double',ArrDelay:'double',DepDel15:'int64',ArrDel15:'int64',Cancelled:'int64',CancellationCode:'string',Diverted:'int64',CarrierDelay:'double',WeatherDelay:'double',NASDelay:'double',SecurityDelay:'double',LateAircraftDelay:'double',Distance:'double',AirTime:'double',SourceFile:'string',IsValidRecord:'boolean',IsCompleted:'boolean',IsArrivalEligible:'boolean',PositiveArrivalDelay:'double',FlightStatus:'string',IsCauseEligible:'boolean',HasCompleteCauseData:'boolean',Route:'string',DepartureTimeBand:'string'},
DimDate:{Date:'dateTime',Year:'int64',Quarter:'string',MonthNumber:'int64',Month:'string',MonthYear:'string',DayOfWeekNumber:'int64',DayOfWeek:'string',IsWeekend:'boolean'},
DimAirline:{DOT_ID_Reporting_Airline:'int64',Reporting_Airline:'string'},DimOriginAirport:{OriginAirportID:'int64',Origin:'string',OriginCityName:'string'},DimDestinationAirport:{DestAirportID:'int64',Dest:'string',DestCityName:'string'},Controls:{MinimumFlights:'int64'},TopNChoice:{TopN:'int64'}};
const measures=[];const add=(name,dax,format='#,0',folder='Operations')=>measures.push({name,dax,format,folder});
add('Total Flights','COALESCE(COUNTROWS(FactFlights),0)');
add('Completed Flights','CALCULATE([Total Flights], KEEPFILTERS(FactFlights[IsCompleted] = TRUE()))');
add('Cancelled Flights','CALCULATE([Total Flights], KEEPFILTERS(FactFlights[Cancelled] = 1))');
add('Diverted Flights','CALCULATE([Total Flights], KEEPFILTERS(FactFlights[Diverted] = 1))');
add('Arrival-Eligible Flights','CALCULATE([Total Flights], KEEPFILTERS(FactFlights[IsArrivalEligible] = TRUE()))');
add('On-Time Arrivals','CALCULATE([Arrival-Eligible Flights], KEEPFILTERS(FactFlights[ArrDelay] < 15))');
add('Arrival Delays 15+ Minutes','CALCULATE([Arrival-Eligible Flights], KEEPFILTERS(FactFlights[ArrDelay] >= 15))');
for(const [name,num,den] of [['On-Time Arrival %','On-Time Arrivals','Arrival-Eligible Flights'],['Arrival Delay 15+ %','Arrival Delays 15+ Minutes','Arrival-Eligible Flights'],['Cancellation %','Cancelled Flights','Total Flights'],['Diversion %','Diverted Flights','Total Flights']])add(name,`DIVIDE([${num}],[${den}])`,'0.0%');
add('Average Arrival Delay','CALCULATE(AVERAGE(FactFlights[ArrDelay]), KEEPFILTERS(FactFlights[IsArrivalEligible] = TRUE()))','0.0');
add('Average Positive Arrival Delay','CALCULATE(AVERAGE(FactFlights[ArrDelay]), KEEPFILTERS(FactFlights[IsArrivalEligible] = TRUE()), KEEPFILTERS(FactFlights[ArrDelay] > 0))','0.0');
add('Total Arrival Delay Minutes','SUM(FactFlights[PositiveArrivalDelay])','#,0.0');
add('Missing Arrival Delay Flights','CALCULATE([Completed Flights], KEEPFILTERS(ISBLANK(FactFlights[ArrDelay])))');
add('Invalid Records','CALCULATE([Total Flights], KEEPFILTERS(FactFlights[IsValidRecord] = FALSE()))');
add('Delay-Cause Eligible Flights','CALCULATE([Total Flights], KEEPFILTERS(FactFlights[IsCauseEligible] = TRUE()))');
add('Complete Delay-Cause Flights','CALCULATE([Total Flights], KEEPFILTERS(FactFlights[HasCompleteCauseData] = TRUE()))');
add('Delay-Cause Completeness %','DIVIDE([Complete Delay-Cause Flights],[Delay-Cause Eligible Flights])','0.0%','Reported attribution');
for(const [label,col] of [['Carrier','CarrierDelay'],['Weather','WeatherDelay'],['NAS','NASDelay'],['Security','SecurityDelay'],['Late Aircraft','LateAircraftDelay']])add(`Total ${label} Delay Minutes`,`CALCULATE(SUM(FactFlights[${col}]), KEEPFILTERS(FactFlights[IsCauseEligible] = TRUE()))`,'#,0.0','Reported attribution');
add('Total Reported Delay-Cause Minutes','[Total Carrier Delay Minutes]+[Total Weather Delay Minutes]+[Total NAS Delay Minutes]+[Total Security Delay Minutes]+[Total Late Aircraft Delay Minutes]','#,0.0','Reported attribution');
add('Previous Month On-Time %','CALCULATE([On-Time Arrival %], DATEADD(DimDate[Date], -1, MONTH))','0.0%','Time intelligence');
add('On-Time MoM pp','VAR Previous = [Previous Month On-Time %] RETURN IF(NOT ISBLANK(Previous) && NOT ISBLANK([On-Time Arrival %]),100*([On-Time Arrival %]-Previous))','0.0 "pp"','Time intelligence');
add('Minimum Flight Threshold','SELECTEDVALUE(Controls[MinimumFlights],100)');
add('Selected Top N','SELECTEDVALUE(TopNChoice[TopN],10)');
add('Carrier Rank','VAR CurrentRate=[On-Time Arrival %] RETURN IF([Arrival-Eligible Flights]>=[Minimum Flight Threshold] && NOT ISBLANK(CurrentRate), RANKX(FILTER(ALLSELECTED(DimAirline[Reporting_Airline]),CALCULATE([Arrival-Eligible Flights])>=[Minimum Flight Threshold]),[On-Time Arrival %],CurrentRate,DESC,DENSE))');
add('Route Disruption Rank','VAR CurrentRate=[Arrival Delay 15+ %] RETURN IF([Arrival-Eligible Flights]>=[Minimum Flight Threshold] && NOT ISBLANK(CurrentRate),RANKX(FILTER(ALLSELECTED(FactFlights[Route]),CALCULATE([Arrival-Eligible Flights])>=[Minimum Flight Threshold]),[Arrival Delay 15+ %],CurrentRate,DESC,DENSE))');
add('Top Route Delay %','IF([Route Disruption Rank]<=[Selected Top N] && NOT ISBLANK([Route Disruption Rank]),[Arrival Delay 15+ %])','0.0%');
add('Report Scope','"AeroInsight BI | BTS Reporting Carrier | 2025 | " & FORMAT([Total Flights],"#,0") & " reported flights"','', 'Report context');
add('Punctuality Color','SWITCH(TRUE(), ISBLANK([On-Time Arrival %]), "#eef2f6", [On-Time Arrival %] < 0.75, "#fff0cc", [On-Time Arrival %] < 0.85, "#e5effa", "#d8f1eb")','', 'Report context');
for(const [table,cols] of Object.entries(fields)){
 let text=`table ${table}\n`;
 if(table==='DimDate')text+='\tdataCategory: Time\n';
 for(const [col,type] of Object.entries(cols)){
 text+=`\n\tcolumn ${col}\n\t\tdataType: ${type}\n\t\tsourceColumn: ${col}\n\t\tsummarizeBy: none\n`;
 if(/ID$/.test(col)||table==='FactFlights'&&['SourceFile','IsValidRecord','IsCompleted','IsArrivalEligible','HasCompleteCauseData','IsCauseEligible'].includes(col))text+='\t\tisHidden\n';
 if(table==='DimDate'&&col==='Date')text+='\t\tisKey\n\t\tformatString: yyyy-MM-dd\n';
 if(table==='DimDate'&&col==='Month')text+='\t\tsortByColumn: MonthNumber\n';
 if(table==='DimDate'&&col==='DayOfWeek')text+='\t\tsortByColumn: DayOfWeekNumber\n';
 }
 if(table==='FactFlights')for(const m of measures){text+=`\n\t/// ${m.folder}: ${m.name}. See docs/KPI_DEFINITIONS.md for population and units.\n\tmeasure '${m.name}' = ${m.dax}\n\t\tdisplayFolder: ${m.folder}\n`;if(m.format)text+=`\t\tformatString: ${m.format}\n`;}
 text+=`\n\tpartition ${table} = m\n\t\tmode: import\n\t\tsource =\n${sources[table].split('\n').map(x=>'\t\t\t\t'+x).join('\n')}\n`;
 write(`${model}/tables/${table}.tmdl`,text);
 if(table!=='FactFlights'&&table!=='DimDate')write(`powerquery/${table}.pq`,sources[table]+'\n');
}
const rels=[['Date','FlightDate','DimDate','Date'],['Airline','DOT_ID_Reporting_Airline','DimAirline','DOT_ID_Reporting_Airline'],['Origin','OriginAirportID','DimOriginAirport','OriginAirportID'],['Destination','DestAirportID','DimDestinationAirport','DestAirportID']];
write(model+'/relationships.tmdl',rels.map(([n,c,t,k])=>`relationship ${n}\n\tfromColumn: FactFlights.${c}\n\ttoColumn: ${t}.${k}\n\tcrossFilteringBehavior: oneDirection\n`).join('\n'));
let base=read(model+'/model.tmdl').split('ref table')[0].replace('annotation __PBI_TimeIntelligenceEnabled = 1','annotation __PBI_TimeIntelligenceEnabled = 0');
base=base.replace(/^ref cultureInfo en-GB\s*$/gm,'');
base+='\n'+Object.keys(fields).map(t=>`ref table ${t}`).join('\n')+'\n\nref expression pDataFolder\nref expression RawFlights\nref cultureInfo en-GB\n';write(model+'/model.tmdl',base);
write('dax/measures.dax',measures.map(m=>`// ${m.folder}\n${m.name} = ${m.dax}\n`).join('\n'));json('dax/measure_inventory.json',measures);
console.log(`Generated ${Object.keys(fields).length} tables and ${measures.length} explicit measures. Local data binding: ${local}.`);

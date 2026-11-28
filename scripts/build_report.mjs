import fs from 'node:fs';import path from 'node:path';
const root='AeroInsightBI.Report/definition';
const json=(p,o)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(o,null,2)+'\n');};
const lit=v=>({expr:{Literal:{Value:typeof v==='boolean'?String(v):typeof v==='number'?`${v}D`:`'${v.replaceAll("'","''")}'`}}});
const col=(t,p)=>({Column:{Expression:{SourceRef:{Entity:t}},Property:p}});
const measure=n=>({Measure:{Expression:{SourceRef:{Entity:'FactFlights'}},Property:n}});
const projection=f=>{let q=f.Column||f.Measure;return {field:f,queryRef:q.Expression.SourceRef.Entity+'.'+q.Property,nativeQueryRef:q.Property};};
let z=0;
function visual(page,name,type,x,y,w,h,roles,title){let queryState={};for(let [k,arr] of Object.entries(roles))queryState[k]={projections:arr.map(projection)};
let obj={$schema:'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.7.0/schema.json',name,position:{x,y,width:w,height:h,z:z++,tabOrder:z},visual:{visualType:type,query:{queryState},visualContainerObjects:{
 title:[{properties:{show:lit(true),text:lit(title),fontSize:lit(12),fontColor:{solid:{color:lit('#142d4e')}}}}],
 background:[{properties:{show:lit(true),color:{solid:{color:lit('#ffffff')}},transparency:lit(0)}}]
}}};
json(`${root}/pages/${page}/visuals/${name}/visual.json`,obj);}
function text(page,name,text,x,y,w,h,size=16){json(`${root}/pages/${page}/visuals/${name}/visual.json`,{$schema:'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.7.0/schema.json',name,position:{x,y,width:w,height:h,z:z++,tabOrder:z},visual:{visualType:'textbox',objects:{general:[{properties:{paragraphs:[{textRuns:[{value:text,textStyle:{fontFamily:'Segoe UI',fontSize:size+'pt',color:'#142d4e'}}]}]}}]}}});}
function page(id,title,subtitle){json(`${root}/pages/${id}/page.json`,{$schema:'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json',name:id,displayName:title,displayOption:'FitToPage',height:900,width:1440});
text(id,'heading','AEROINSIGHT BI  /  '+title,24,16,1392,48,23);text(id,'caption',subtitle,24,64,1392,42,11);
visual(id,'month_filter','slicer',24,116,330,90,{Values:[col('DimDate','MonthYear')]},'2025 month');
visual(id,'airline_filter','slicer',374,116,330,90,{Values:[col('DimAirline','Reporting_Airline')]},'Reporting carrier');
text(id,'scope','Historical BTS reporting-carrier records • 2025 • on time = arrival delay <15 minutes among arrival-eligible flights. Use the slicer eraser to reset selections.',24,856,1392,40,9);}
const card=(p,id,m,x,y,w=220)=>visual(p,id,'card',x,y,w,110,{Values:[measure(m)]},m);
const chart=(p,id,type,t,c,ms,x,y,w,h,title)=>visual(p,id,type,x,y,w,h,{Category:[col(t,c)],Y:ms.map(measure)},title);
const table=(p,id,cols,ms,x,y,w,h,title)=>visual(p,id,'tableEx',x,y,w,h,{Values:[...cols.map(([t,c])=>col(t,c)),...ms.map(measure)]},title);
const pages=[['overview','Executive overview'],['airline','Airline performance'],['airports','Airport & route intelligence'],['disruption','Delay & disruption'],['trends','Operational trends']];
page('overview','Executive overview','Punctuality and service reliability at a glance. Signed mean delay includes early arrivals; cancellation and diversion rates use all records.');
['Total Flights','On-Time Arrival %','Arrival Delay 15+ %','Cancellation %','Diversion %','Average Arrival Delay'].forEach((m,i)=>card('overview','kpi_'+i,m,24+i*234,222));
chart('overview','monthly','lineChart','DimDate','MonthYear',['On-Time Arrival %','Cancellation %'],24,350,820,320,'Monthly on-time and cancellation rates');
chart('overview','carrier_comparison','clusteredBarChart','DimAirline','Reporting_Airline',['On-Time Arrival %'],864,350,552,320,'Reporting carrier on-time rate');
text('overview','interpretation','WHAT THE NUMBERS MEAN  |  Punctuality excludes cancelled/diverted flights and missing arrival delay. Exactly 15 minutes late counts as delayed. These rates describe historical operations and do not establish causes or savings.',24,694,1392,128,15);
page('airline','Airline performance','Compare rates alongside arrival-eligible volumes. Differences can reflect route mix, seasonality and operating conditions.');
card('airline','volume','Total Flights',724,116,330);card('airline','ontime','On-Time Arrival %',1074,116,342);
table('airline','airlines',[['DimAirline','Reporting_Airline']],['Total Flights','Arrival-Eligible Flights','On-Time Arrival %','Cancellation %','Diversion %','Average Arrival Delay','Carrier Rank'],24,250,1392,330,'Carrier benchmarks | minimum-volume eligibility applies to rank');
chart('airline','carrier_trend','lineChart','DimDate','MonthYear',['On-Time Arrival %','Arrival Delay 15+ %'],24,606,1392,230,'Monthly punctuality under selected carrier filters');
page('airports','Airport & route intelligence','Directed routes: A → B differs from B → A. Use volume thresholds before interpreting route rankings.');
visual('airports','origin_filter','slicer',724,116,330,90,{Values:[col('DimOriginAirport','Origin')]},'Origin airport');visual('airports','dest_filter','slicer',1074,116,342,90,{Values:[col('DimDestinationAirport','Dest')]},'Destination airport');
table('airports','origin_performance',[['DimOriginAirport','Origin']],['Total Flights','On-Time Arrival %','Cancellation %'],24,226,670,260,'Origin airport performance');
table('airports','destination_performance',[['DimDestinationAirport','Dest']],['Total Flights','On-Time Arrival %','Diversion %'],714,226,702,260,'Destination airport performance');
visual('airports','minimum','slicer',24,508,240,90,{Values:[col('Controls','MinimumFlights')]},'Minimum eligible flights');visual('airports','topn','slicer',284,508,200,90,{Values:[col('TopNChoice','TopN')]},'Top N ranks');
table('airports','routes',[['FactFlights','Route']],['Total Flights','Arrival-Eligible Flights','On-Time Arrival %','Top Route Delay %','Route Disruption Rank'],24,620,1392,216,'Route investigation | rank is based on 15+ delay rate, descending');
page('disruption','Delay & disruption','Reported delay attribution covers eligible late arrivals. Blank cause data is unavailable, not evidence of zero delay.');
card('disruption','cancelled','Cancelled Flights',724,116,330);card('disruption','diverted','Diverted Flights',1074,116,342);
['Total Carrier Delay Minutes','Total Weather Delay Minutes','Total NAS Delay Minutes','Total Security Delay Minutes','Total Late Aircraft Delay Minutes'].forEach((m,i)=>card('disruption','cause_'+i,m,24+i*280,244,260));
chart('disruption','cause_trend','lineChart','DimDate','MonthYear',['Total Carrier Delay Minutes','Total Weather Delay Minutes','Total NAS Delay Minutes','Total Late Aircraft Delay Minutes'],24,380,900,320,'Monthly reported delay attribution (minutes)');
table('disruption','cancellation_codes',[['FactFlights','CancellationCode']],['Cancelled Flights'],944,380,472,200,'Cancellation codes: A carrier / B weather / C NAS / D security');
card('disruption','completeness','Delay-Cause Completeness %',944,606,472);
text('disruption','causes_note','Reported attribution is the carrier-submitted classification. It is not an independent causal investigation. Positive arrival minutes and attributed delay-cause minutes have different populations; compare coverage before comparing totals.',24,744,1392,84,13);
page('trends','Operational trends','Investigate time patterns and selected airline–airport combinations. Previous-month comparisons are blank where prior data is unavailable.');
card('trends','previous','Previous Month On-Time %',724,116,330);card('trends','mom','On-Time MoM pp',1074,116,342);
chart('trends','weekdays','clusteredColumnChart','DimDate','DayOfWeek',['On-Time Arrival %'],24,250,680,260,'Day-of-week punctuality (Monday first)');
chart('trends','departure_bands','clusteredColumnChart','FactFlights','DepartureTimeBand',['Arrival Delay 15+ %'],724,250,692,260,'Scheduled departure band (origin local time)');
table('trends','investigation',[['DimAirline','Reporting_Airline'],['DimOriginAirport','Origin']],['Total Flights','Arrival-Eligible Flights','On-Time Arrival %','Cancellation %'],24,536,1392,230,'Airline–origin investigation matrix');
text('trends','questions','OPERATIONAL QUESTIONS WORTH INVESTIGATING  |  Do high-delay routes remain elevated across months? Are selected airport patterns shared by several carriers? What changes when small volumes are excluded? Patterns generate hypotheses; they do not prove causes.',24,786,1392,64,12);
json(`${root}/pages/pages.json`,{$schema:'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.0.0/schema.json',pageOrder:pages.map(x=>x[0]),activePageName:'overview'});
// Preserve Desktop's original blank page for provenance; hide it from navigation.
const old=fs.readdirSync(`${root}/pages`).filter(x=>!pages.some(y=>y[0]===x)&&fs.statSync(`${root}/pages/${x}`).isDirectory());
for(const p of old){const f=`${root}/pages/${p}/page.json`;const o=JSON.parse(fs.readFileSync(f,'utf8'));o.visibility='HiddenInViewMode';json(f,o);}
console.log('Generated five primary PBIR pages with native visuals and slicers; Desktop validation required.');

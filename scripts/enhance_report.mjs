// Native PBIR additions use Microsoft's published page, bookmark and visual schemas.
import fs from 'node:fs';import path from 'node:path';
const root='AeroInsightBI.Report/definition';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const put=(p,o)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(o,null,2)+'\n');};
const lit=v=>({expr:{Literal:{Value:typeof v==='boolean'?String(v):typeof v==='number'?v+'D':"'"+v.replaceAll("'","''")+"'"}}});
const col=(t,p)=>({Column:{Expression:{SourceRef:{Entity:t}},Property:p}});
const ms=p=>({Measure:{Expression:{SourceRef:{Entity:'FactFlights'}},Property:p}});
const proj=f=>{const x=f.Column||f.Measure;return{field:f,queryRef:x.Expression.SourceRef.Entity+'.'+x.Property,nativeQueryRef:x.Property};};
const vSchema='https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.7.0/schema.json';
function visual(page,id,type,x,y,w,h,roles,title){let state={};for(const [role,fields]of Object.entries(roles))state[role]={projections:fields.map(proj)};
let v={$schema:vSchema,name:id,position:{x,y,width:w,height:h,z:100,tabOrder:100},visual:{visualType:type,query:{queryState:state},visualContainerObjects:{title:[{properties:{show:lit(true),text:lit(title),fontSize:lit(13)}}]}}};
put(`${root}/pages/${page}/visuals/${id}/visual.json`,v);return v;}
function text(page,id,value,x,y,w,h,size=14){put(`${root}/pages/${page}/visuals/${id}/visual.json`,{$schema:vSchema,name:id,position:{x,y,width:w,height:h,z:100,tabOrder:100},visual:{visualType:'textbox',objects:{general:[{properties:{paragraphs:[{textRuns:[{value,textStyle:{fontSize:size+'pt',fontFamily:'Segoe UI',color:'#142d4e'}}]}]}}]}}});}
const drill='9d1884aa03be97d71181';
put(`${root}/pages/${drill}/page.json`,{$schema:'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json',name:drill,displayName:'Route detail',displayOption:'FitToPage',width:1440,height:900,type:'Drillthrough',visibility:'HiddenInViewMode',
filterConfig:{filters:[{name:'route_context_filter',field:col('FactFlights','Route'),type:'Categorical',howCreated:'Drillthrough'}]},
pageBinding:{name:'route_detail_binding',type:'Drillthrough',parameters:[{name:'route_context_parameter',boundFilter:'route_context_filter',fieldExpr:col('FactFlights','Route')}],acceptsFilterContext:'Default'}});
text(drill,'heading','AEROINSIGHT BI  /  Route investigation',24,20,1392,60,25);
text(drill,'explanation','Right-click a route in the investigation table → Drill through → Route detail. All other selected context is retained. Use the Executive overview tab to return.',24,86,1392,80);
visual(drill,'route_metrics','tableEx',24,200,1392,210,{Values:[col('FactFlights','Route'),ms('Total Flights'),ms('Arrival-Eligible Flights'),ms('On-Time Arrival %'),ms('Cancellation %'),ms('Average Arrival Delay')]},'Directed route context');
visual(drill,'route_months','lineChart',24,440,1392,350,{Category:[col('DimDate','MonthYear')],Y:[ms('On-Time Arrival %'),ms('Arrival Delay 15+ %')]},'Monthly arrival performance for the selected route');
const tip='kpi_tooltip';
put(`${root}/pages/${tip}/page.json`,{$schema:'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json',name:tip,displayName:'Punctuality definitions',displayOption:'FitToPage',width:640,height:360,type:'Tooltip',visibility:'HiddenInViewMode',pageBinding:{name:'punctuality_tooltip_binding',type:'Tooltip',acceptsFilterContext:'Default'}});
text(tip,'title','Punctuality / filtered context',16,12,608,50,20);
visual(tip,'eligible','card',16,72,292,100,{Values:[ms('Arrival-Eligible Flights')]},'Arrival-eligible flights');
visual(tip,'rate','card',328,72,292,100,{Values:[ms('On-Time Arrival %')]},'On-time arrival rate');
text(tip,'definition','On time means ArrDelay <15 minutes. Exactly 15 is delayed. Cancellations, diversions and missing arrival delay leave this denominator. Early arrivals remain eligible.',16,190,608,145,15);
for(const [p,id]of [['overview','carrier_comparison'],['airline','carrier_trend'],['trends','weekdays']]){
const f=`${root}/pages/${p}/visuals/${id}/visual.json`,o=read(f);o.visual.visualContainerObjects.visualTooltip=[{properties:{show:lit(true),type:lit('ReportPage'),section:lit(tip)}}];put(f,o);}
const main=['overview','airline','airports','disruption','trends'];
const bookmarks=[];
for(const p of main){
 const slicers=fs.readdirSync(`${root}/pages/${p}/visuals`).filter(n=>read(`${root}/pages/${p}/visuals/${n}/visual.json`).visual?.visualType==='slicer');
 const states=Object.fromEntries(slicers.map(n=>{const v=read(`${root}/pages/${p}/visuals/${n}/visual.json`);const field=v.visual.query.queryState.Values.projections[0].field;return[n,{filters:{byExpr:[{name:'reset_'+p+'_'+n,type:'Categorical',expression:field,howCreated:0}]},singleVisual:{visualType:'slicer',objects:{},activeProjections:{Values:[field]}}}];}));
 const name='reset_'+p;bookmarks.push({name});
 put(`${root}/bookmarks/${name}.bookmark.json`,{$schema:'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmark/2.2.0/schema.json',name,displayName:'Reset '+p,options:{applyOnlyToTargetVisuals:true,targetVisualNames:slicers,suppressDisplay:true},explorationState:{version:'1.3',activeSection:p,sections:{[p]:{visualContainers:states}}}});
 const button=visual(p,'reset_page','actionButton',1200,16,210,46,{},'');delete button.visual.query;button.visual.objects={text:[{selector:{id:'default'},properties:{text:lit('Reset page filters'),fontSize:lit(12)}},{properties:{show:lit(true)}}]};button.visual.visualContainerObjects.title=[{properties:{show:lit(false)}}];button.visual.visualContainerObjects.visualLink=[{properties:{show:lit(true),type:lit('Bookmark'),bookmark:lit(name)}}];put(`${root}/pages/${p}/visuals/reset_page/visual.json`,button);
}
put(`${root}/bookmarks/bookmarks.json`,{$schema:'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmarksMetadata/1.0.0/schema.json',items:bookmarks});
for(const [p,id]of [['airline','airlines'],['airports','origin_performance'],['airports','destination_performance'],['trends','investigation']]){
const f=`${root}/pages/${p}/visuals/${id}/visual.json`,o=read(f);o.visual.objects??={};o.visual.objects.values=[{selector:{metadata:'FactFlights.On-Time Arrival %'},properties:{backColor:{solid:{color:{expr:ms('Punctuality Color')}}}}}];put(f,o);}
text('airline','color_legend','Cell color bands: <75%, 75–85%, 85%+. Exploration aids, not service-level targets.',24,582,1392,24,10);
// Other populated measures keep non-Top-N rows alive unless the visual filters explicitly.
{
 const f=`${root}/pages/airports/visuals/routes/visual.json`,o=read(f);
 const metric={Measure:{Expression:{SourceRef:{Source:'f'}},Property:'Top Route Delay %'}};
 o.filterConfig={filters:[{name:'route_topn_visible',field:ms('Top Route Delay %'),type:'Advanced',howCreated:'User',filter:{Version:2,From:[{Name:'f',Entity:'FactFlights',Type:0}],Where:[{Condition:{Not:{Expression:{In:{Expressions:[metric],Values:[[{Literal:{Value:'null'}}]]}}}}}]}}]};
 o.visual.query.sortDefinition={sort:[{field:ms('Route Disruption Rank'),direction:'Ascending'}],isDefaultSort:true};
 put(f,o);
}
const order=read(`${root}/pages/pages.json`);order.pageOrder=[...main,drill,tip];put(`${root}/pages/pages.json`,order);
console.log('Added native route drill-through, report-page tooltips, reset bookmarks/buttons and contextual cell colors. Desktop verification required.');

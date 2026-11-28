# KPI contract

Scope: official BTS **Reporting Carrier**, calendar 2025; one retained reported flight record per fact row. This is not the Marketing Carrier population or all worldwide airline traffic. Duplicate-looking records are retained pending investigation.

| Measure | Definition / denominator | Units |
|---|---|---|
| Total Flights | All imported records in filter context | Flights |
| Completed Flights | Cancelled=0 and Diverted=0 | Flights |
| Cancelled Flights / Cancellation % | Cancelled=1 / all records | Count / % |
| Diverted Flights / Diversion % | Diverted=1 / all records | Count / % |
| Arrival-Eligible Flights | Valid record, completed, observed ArrDelay | Flights |
| On-Time Arrivals / On-Time Arrival % | Eligible ArrDelay <15 / arrival eligible | Count / % |
| Arrival Delays 15+ Minutes / Arrival Delay 15+ % | Eligible ArrDelay >=15 / arrival eligible | Count / % |
| Average Arrival Delay | Signed ArrDelay averaged among eligible flights, including negatives | Minutes |
| Average Positive Arrival Delay | ArrDelay averaged only among eligible flights with ArrDelay >0 | Minutes |
| Total Arrival Delay Minutes | Sum max(ArrDelay,0) among eligible flights | Positive minutes |
| Missing Arrival Delay Flights | Completed rows with blank ArrDelay | Flights |
| Invalid Records | Rows failing the explicit validation flag | Records |
| Total [category] Delay Minutes | Sum of observed category values among eligible flights arriving 15+ minutes late | Attributed minutes |
| Total Reported Delay-Cause Minutes | Sum of five observed cause-minute measures | Attributed minutes |
| Delay-Cause Completeness % | Late eligible rows with all five cause fields observed / late eligible rows | % |
| Previous Month On-Time % | On-time measure under DATEADD(date,-1,MONTH) | % |
| On-Time MoM pp | 100 × (current rate − previous rate), blank if either unavailable | Percentage points |

All ratios use DIVIDE and return BLANK with zero denominators. Missing arrival delay never becomes zero or on time. Exactly 15 minutes late is delayed. Blanks in reported causes are not filled with zero; SUM ignores unavailable values, so coverage is shown explicitly. Sum of observed cause values is a partial total if coverage is incomplete. The five categories are Carrier, Weather, NAS, Security, and Late Aircraft. No causal effect is inferred.

`Minimum Flight Threshold` reads the disconnected Controls slicer, default 100 eligible flights; `Selected Top N` defaults to 10. Carrier Rank uses descending on-time rate among carriers meeting the minimum in ALLSELECTED context. Route Disruption Rank uses descending 15+ delay rate among directed routes meeting that threshold. Dense ties can produce more than N routes; the Top Route Delay % measure blanks ranks above N. Slicers affect all measures through single-direction relationships; Controls affects only measures explicitly referencing it.

Volume and Top-N use separate disconnected parameter tables, Controls and TopNChoice, so an arbitrary selection in one does not restrict the other's choices.

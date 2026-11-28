$ErrorActionPreference='Stop'
Add-Type -Path (Join-Path $PSScriptRoot '../scripts/ReferenceAudit.cs')
$m=[ReferenceAudit+Metric]::new()
foreach($delay in @(-10,0,14,15,45)){
 $causes=if($delay -eq 15){[Nullable[double][]]@(1,2,3,4,5)}else{[Nullable[double][]]@($null,$null,$null,$null,$null)}
 $m.Add(0,0,$delay,$causes)
}
$empty=[Nullable[double][]]@($null,$null,$null,$null,$null)
$m.Add(0,0,$null,$empty);$m.Add(1,0,$null,$empty);$m.Add(0,1,$null,$empty)
$expected=@{Flights=8;Completed=6;Cancelled=1;Diverted=1;Eligible=5;OnTime=3;Delayed=2;MissingArrival=1;SignedMinutes=64;PositiveMinutes=74;PositiveFlights=3;CauseEligible=2;CauseComplete=1}
foreach($k in $expected.Keys){if($m.$k -ne $expected[$k]){throw "$k expected $($expected[$k]), actual $($m.$k)"}}
if([math]::Abs($m.OnTime/$m.Eligible-.6) -gt 1e-12){throw 'On-time denominator failure'}
if($m.Cancelled/$m.Flights -ne .125){throw 'Cancellation denominator failure'}
$parsed=[ReferenceAudit]::Parse('"Airport, City","Escaped ""quote""",-10,')
if($parsed.Count -ne 4 -or $parsed[0] -ne 'Airport, City' -or $parsed[1] -ne 'Escaped "quote"'){throw 'CSV parser failure'}
Write-Output 'PASS: 16 known-answer reference/CSV checks. These are reference tests, not live DAX certification.'

param([Parameter(Mandatory)][int]$Port)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
Push-Location $root
try{
 & ./scripts/query_model.ps1 -Port $Port -QueryFile tests/annual.dax -OutputFile data/reference/dax_annual_actual.json
 $actual=Get-Content data/reference/dax_annual_actual.json -Raw | ConvertFrom-Json
 $expected=Import-Csv data/reference/annual_reference.csv
 if($actual.'[Flights]' -ne [int64]$expected.Flights){throw "Model is not fully refreshed/reconciled. Expected $($expected.Flights), actual $($actual.'[Flights]')."}
 $checks=@()
 foreach($field in @('Flights','Completed','Cancelled','Diverted','Eligible','OnTime','Delayed','MissingArrival','PositiveMinutes','CarrierMinutes','WeatherMinutes','NASMinutes','SecurityMinutes','LateAircraftMinutes','CauseEligible','CauseComplete')){
  $a=[double]$actual.('['+$field+']');$e=[double]$expected.$field
  $checks += [pscustomobject]@{Scope='Annual';Metric=$field;Expected=$e;Actual=$a;Pass=([math]::Abs($a-$e) -lt 1e-6)}
 }
 $derived=@{OnTimeRate=([double]$expected.OnTime/[double]$expected.Eligible);CancellationRate=([double]$expected.Cancelled/[double]$expected.Flights);DiversionRate=([double]$expected.Diverted/[double]$expected.Flights);MeanSignedDelay=([double]$expected.SignedMinutes/[double]$expected.Eligible);MeanPositiveDelay=([double]$expected.PositiveMinutes/[double]$expected.PositiveFlights)}
 foreach($field in $derived.Keys){$a=[double]$actual.('['+$field+']');$e=$derived[$field];$checks += [pscustomobject]@{Scope='Annual';Metric=$field;Expected=$e;Actual=$a;Pass=([math]::Abs($a-$e) -lt 1e-8)}}
 & ./scripts/query_model.ps1 -Port $Port -QueryFile tests/monthly.dax -OutputFile data/reference/dax_monthly_actual.json
 $months=Get-Content data/reference/dax_monthly_actual.json -Raw | ConvertFrom-Json
 $ref=Import-Csv data/reference/month_reference.csv
 foreach($r in $ref){$m=@($months | Where-Object {$_.'DimDate[MonthYear]' -eq $r.Group})
  if($m.Count -ne 1){throw "Missing/ambiguous model month $($r.Group)"}
  foreach($field in @('Flights','Cancelled','Diverted','Eligible','OnTime','Delayed')){
   $a=[double]$m[0].('['+$field+']');$e=[double]$r.$field
   $checks += [pscustomobject]@{Scope=$r.Group;Metric=$field;Expected=$e;Actual=$a;Pass=($a -eq $e)}
  }
  $previous=@($ref | Where-Object {$_.Group -eq ([DateTime]::ParseExact($r.Group,'yyyy-MM',$null).AddMonths(-1).ToString('yyyy-MM'))})
  foreach($field in @('PreviousMonth','MoMpp')){
   $a=$m[0].('['+$field+']')
   $e=if($previous.Count){$rate=[double]$previous[0].OnTime/[double]$previous[0].Eligible;if($field -eq 'PreviousMonth'){$rate}else{100*([double]$r.OnTime/[double]$r.Eligible-$rate)}}else{$null}
   $pass=if($null -eq $e){$null -eq $a}else{$null -ne $a -and [math]::Abs([double]$a-$e) -lt 1e-8}
   $checks += [pscustomobject]@{Scope=$r.Group;Metric=$field;Expected=$e;Actual=$a;Pass=$pass}
  }
 }
 & ./scripts/query_model.ps1 -Port $Port -QueryFile tests/carriers.dax -OutputFile data/reference/dax_carriers_actual.json
 $carriers=Get-Content data/reference/dax_carriers_actual.json -Raw | ConvertFrom-Json
 foreach($r in (Import-Csv data/reference/airline_reference.csv)){
  $c=@($carriers | Where-Object {$_.'DimAirline[Reporting_Airline]' -eq $r.Group});if($c.Count -ne 1){throw "Missing carrier $($r.Group)"}
  foreach($field in @('Flights','Cancelled','Diverted','Eligible','OnTime','Delayed')){$a=[double]$c[0].('['+$field+']');$e=[double]$r.$field;$checks += [pscustomobject]@{Scope=$r.Group;Metric=$field;Expected=$e;Actual=$a;Pass=($a -eq $e)}}
 }
 $checks | Export-Csv data/reference/model_reconciliation.csv -NoTypeInformation
 if(@($checks | Where-Object {!$_.Pass}).Count){throw 'Production DAX reconciliation failed; inspect model_reconciliation.csv'}
 Write-Output "PASS: $($checks.Count) annual/monthly/carrier production DAX checks. Additional integrity/rank/interaction testing is separate."
}finally{Pop-Location}

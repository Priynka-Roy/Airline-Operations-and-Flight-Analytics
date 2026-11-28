$ErrorActionPreference='Stop'
$a=Get-Content (Join-Path $PSScriptRoot '../data/reference/dax_fixture_actual.json') -Raw | ConvertFrom-Json
$expected=@{'[Total]'=8;'[Eligible]'=5;'[OnTime]'=3;'[Delayed15]'=2;'[OnTimeRate]'=.6;'[MeanSignedDelay]'=12.8;'[PositiveMinutes]'=74}
foreach($k in $expected.Keys){if([math]::Abs([double]$a.$k-$expected[$k]) -gt 1e-10){throw "DAX fixture mismatch for $k"}}
if($null -ne $a.'[ZeroDenominator]'){throw 'Zero denominator must return BLANK'}
Write-Output 'PASS: all 8 executed DAX fixture outputs match independent expected values.'

param([Parameter(Mandatory)][int]$Port)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
Push-Location $root
try{
 & ./scripts/query_model.ps1 -Port $Port -QueryFile tests/integrity.dax -OutputFile data/reference/dax_integrity_actual.json
 $a=Get-Content data/reference/dax_integrity_actual.json -Raw | ConvertFrom-Json
 $checks=@()
 $expected=@{OrphanDates=0;OrphanCarriers=0;OrphanOrigins=0;OrphanDestinations=0;DateRows=365;DateKeys=365;CarrierRows=14;CarrierKeys=14;OriginRows=352;OriginKeys=352;DestinationRows=352;DestinationKeys=352;Threshold500WithTop20=500;Top20WithThreshold500=20}
 foreach($f in $expected.Keys){$v=[double]$a.('['+$f+']');$checks += [pscustomobject]@{Check=$f;Expected=$expected[$f];Actual=$v;Pass=($v -eq $expected[$f])}}
 $checks += [pscustomobject]@{Check='Empty eligible denominator';Expected='BLANK';Actual=$a.'[NoEligiblePunctuality]';Pass=($null -eq $a.'[NoEligiblePunctuality]')}
 & ./scripts/query_model.ps1 -Port $Port -QueryFile tests/carriers.dax -OutputFile data/reference/dax_carriers_actual.json
 $actual=Get-Content data/reference/dax_carriers_actual.json -Raw | ConvertFrom-Json
 $ref=@(Import-Csv data/reference/airline_reference.csv | Sort-Object {[double]$_.OnTime/[double]$_.Eligible} -Descending)
 for($i=0;$i -lt $ref.Count;$i++){$r=$ref[$i];$row=@($actual | Where-Object {$_.'DimAirline[Reporting_Airline]' -eq $r.Group})[0];$v=$row.'[Rank]';$checks += [pscustomobject]@{Check=('Carrier rank '+$r.Group);Expected=($i+1);Actual=$v;Pass=($v -eq ($i+1))}}
 & ./scripts/query_model.ps1 -Port $Port -QueryFile tests/routes.dax -OutputFile data/reference/dax_routes_actual.json
 $routes=Get-Content data/reference/dax_routes_actual.json -Raw | ConvertFrom-Json
 $ref=@(Import-Csv data/reference/route_reference.csv | Where-Object {[int64]$_.Eligible -ge 1000} | Sort-Object @{e={[double]$_.Delayed/[double]$_.Eligible};Descending=$true},Group | Select-Object -First 10)
 foreach($r in $ref){$row=@($routes | Where-Object {$_.'FactFlights[Route]' -eq $r.Group});$rate=[double]$r.Delayed/[double]$r.Eligible;$pass=$row.Count -eq 1 -and [math]::Abs($row[0].'[Rate]'-$rate) -lt 1e-10 -and $row[0].'[Eligible]' -eq [int64]$r.Eligible -and [math]::Abs($row[0].'[TopRate]'-$rate) -lt 1e-10;$checks += [pscustomobject]@{Check=('Top route '+$r.Group);Expected=$rate;Actual=if($row.Count){$row[0].'[Rate]'}else{$null};Pass=$pass}}
 $checks | Export-Csv data/reference/integrity_and_rank_checks.csv -NoTypeInformation
 if(@($checks | Where-Object {!$_.Pass}).Count){throw 'Integrity or ranking failure; inspect data/reference/integrity_and_rank_checks.csv'}
 Write-Output "PASS: $($checks.Count) integrity, independent-control, empty-denominator and volume-aware rank checks."
}finally{Pop-Location}

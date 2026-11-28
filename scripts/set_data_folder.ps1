param([switch]$Local,[string]$DataFolder)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
if(!$DataFolder){$DataFolder=if($Local){Join-Path $root 'data/raw'}else{'C:/Data/AeroInsightBI/2025'}}
$value=$DataFolder.Replace('\','/').Replace('"','""')
$file=Join-Path $root 'AeroInsightBI.SemanticModel/definition/expressions.tmdl'
$text=Get-Content -LiteralPath $file -Raw
$pattern='(?ms)(expression pDataFolder =\s*)"(?:[^"]|"")*"'
if(![regex]::IsMatch($text,$pattern)){throw 'Expected one named pDataFolder expression.'}
$text=[regex]::Replace($text,$pattern,{param($m) $m.Groups[1].Value+'"'+$value+'"'},1)
[IO.File]::WriteAllText($file,$text,[Text.UTF8Encoding]::new($false))
Write-Output $(if($Local){'Bound pDataFolder to this checkout.'}else{'Set neutral data-folder binding; native model/report definitions retained.'})

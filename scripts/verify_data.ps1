param([string]$ProjectRoot=(Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference='Stop'
$manifest=Import-Csv (Join-Path $ProjectRoot 'data/metadata/source_manifest.csv')
if($manifest.Count -ne 12){throw 'Download all twelve months before full-year verification.'}
foreach($row in $manifest){
 $path=Join-Path $ProjectRoot ('data/raw/'+$row.CsvFile)
 if((Get-FileHash $path -Algorithm SHA256).Hash -ne $row.CsvSHA256){throw "CSV hash mismatch: $path"}
}
Add-Type -Path (Join-Path $PSScriptRoot 'ReferenceAudit.cs')
[ReferenceAudit]::Run((Join-Path $ProjectRoot 'data/raw'),(Join-Path $ProjectRoot 'data/reference'))

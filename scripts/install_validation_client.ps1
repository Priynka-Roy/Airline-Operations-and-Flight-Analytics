param([string]$Version='19.120.1')
$ErrorActionPreference='Stop'
if($Version -notmatch '^\d+\.\d+\.\d+$'){throw 'Use an explicit stable Microsoft package version.'}
$dest=Join-Path (Split-Path $PSScriptRoot -Parent) 'local/adomd'
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$url="https://api.nuget.org/v3-flatcontainer/microsoft.analysisservices.adomdclient/$Version/microsoft.analysisservices.adomdclient.$Version.nupkg"
Invoke-WebRequest -Uri $url -OutFile (Join-Path $dest 'package.zip') -TimeoutSec 120
Expand-Archive (Join-Path $dest 'package.zip') (Join-Path $dest 'package') -Force
Write-Output "Installed Microsoft ADOMD validation client $Version into the ignored local directory. Not a report runtime dependency."

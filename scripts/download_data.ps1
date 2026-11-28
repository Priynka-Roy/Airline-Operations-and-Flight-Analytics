param([string]$ProjectRoot = (Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference = 'Stop'
$raw = Join-Path $ProjectRoot 'data/raw'
$meta = Join-Path $ProjectRoot 'data/metadata'
New-Item -ItemType Directory -Force -Path $raw,$meta | Out-Null
$indexUrl = 'https://transtats.bts.gov/PREZIP/'
$index = Invoke-WebRequest -Uri $indexUrl -TimeoutSec 90
$index.Content | Set-Content (Join-Path $meta 'official_directory.html') -Encoding utf8
$pattern = 'On_Time_Reporting_Carrier_On_Time_Performance_1987_present_2025_(\d{1,2})\.zip'
$names = [regex]::Matches($index.Content,$pattern).Value | Sort-Object -Unique
if ($names.Count -ne 12) { throw "Expected twelve official reporting-carrier files, found $($names.Count). Inspect the saved official directory." }
$manifest = @()
foreach ($name in $names) {
  $month = [int][regex]::Match($name,$pattern).Groups[1].Value
  $url = $indexUrl + $name
  $target = Join-Path $raw $name
  if (!(Test-Path -LiteralPath $target)) {
    for ($attempt=1; $attempt -le 3; $attempt++) {
      try { Invoke-WebRequest -Uri $url -OutFile ($target+'.partial') -TimeoutSec 240; Move-Item -LiteralPath ($target+'.partial') -Destination $target; break }
      catch { if ($attempt -eq 3) { throw }; Start-Sleep -Seconds (2*$attempt) }
    }
  }
  $zip = [IO.Compression.ZipFile]::OpenRead($target)
  try {
    $csvEntries = @($zip.Entries | Where-Object { $_.Name -like '*.csv' })
    if ($csvEntries.Count -ne 1) { throw "Expected one CSV in $name" }
    $csv = $csvEntries[0]
    $reader = [IO.StreamReader]::new($csv.Open())
    try { $header=$reader.ReadLine() } finally { $reader.Dispose() }
    $header | Set-Content (Join-Path $meta ('schema_2025_{0:00}.csv' -f $month)) -Encoding utf8
    $csvTarget = Join-Path $raw $csv.Name
    if (!(Test-Path -LiteralPath $csvTarget)) { [IO.Compression.ZipFileExtensions]::ExtractToFile($csv,$csvTarget,$false) }
    $manifest += [pscustomobject]@{Year=2025;Month=$month;Url=$url;RetrievedUtc=[DateTime]::UtcNow.ToString('o');Archive=$name;Bytes=(Get-Item $target).Length;SHA256=(Get-FileHash $target -Algorithm SHA256).Hash;CsvFile=$csv.Name;CsvBytes=$csv.Length;CsvSHA256=(Get-FileHash $csvTarget -Algorithm SHA256).Hash}
    $manifest | Sort-Object Month | Export-Csv (Join-Path $meta 'source_manifest.csv') -NoTypeInformation -Encoding utf8
    Write-Output "Verified and extracted 2025-$('{0:00}' -f $month)"
  } finally { $zip.Dispose() }
}

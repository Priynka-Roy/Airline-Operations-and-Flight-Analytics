param([Parameter(Mandatory)][int]$Port)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$lib=Join-Path $root 'local/adomd/package/lib/net8.0'
foreach($name in @('Microsoft.AnalysisServices.Runtime.Core.dll','Microsoft.AnalysisServices.AdomdClient.dll')){[Reflection.Assembly]::LoadFrom((Join-Path $lib $name)) | Out-Null}
$connection=[Microsoft.AnalysisServices.AdomdClient.AdomdConnection]::new("Data Source=localhost:$Port")
$results=@()
try {
 $connection.Open()
 foreach($query in @('annual','monthly','routes')) {
  foreach($iteration in 1..3) {
   $cmd=$connection.CreateCommand(); $cmd.CommandTimeout=300
   $cmd.CommandText=Get-Content (Join-Path $root "tests/$query.dax") -Raw
   $count=0; $watch=[Diagnostics.Stopwatch]::StartNew()
   $reader=$cmd.ExecuteReader()
   try{while($reader.Read()){$count++}}finally{$reader.Close()}
   $watch.Stop();$cmd.Dispose()
   $results += [pscustomobject]@{Query=$query;Iteration=$iteration;Rows=$count;Milliseconds=[math]::Round($watch.Elapsed.TotalMilliseconds,2);CachePolicy='Existing session; no cache clear';Date=(Get-Date).ToUniversalTime().ToString('yyyy-MM-dd')}
  }
 }
} finally {$connection.Close();$connection.Dispose()}
$csv=($results | ConvertTo-Csv -NoTypeInformation) -join "`n"
[IO.File]::WriteAllText((Join-Path $root 'data/reference/query_timings.csv'),$csv+"`n",[Text.UTF8Encoding]::new($false))
$results | Format-Table Query,Iteration,Rows,Milliseconds

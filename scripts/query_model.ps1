param([Parameter(Mandatory)][int]$Port,[Parameter(Mandatory)][string]$QueryFile,[string]$OutputFile='local/query_result.json')
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$lib=Join-Path $root 'local/adomd/package/lib/net8.0'
foreach($name in @('Microsoft.AnalysisServices.Runtime.Core.dll','Microsoft.AnalysisServices.AdomdClient.dll')){
 $p=Join-Path $lib $name
 if(Test-Path $p){[Reflection.Assembly]::LoadFrom($p) | Out-Null}
}
$connection=[Microsoft.AnalysisServices.AdomdClient.AdomdConnection]::new("Data Source=localhost:$Port")
$rows=[Collections.Generic.List[object]]::new()
try{
 $connection.Open();$cmd=$connection.CreateCommand();$cmd.CommandTimeout=300
 $cmd.CommandText=Get-Content -LiteralPath $QueryFile -Raw
 $reader=$cmd.ExecuteReader()
 try{while($reader.Read()){$row=[ordered]@{};for($i=0;$i -lt $reader.FieldCount;$i++){$v=$reader.GetValue($i);$row[$reader.GetName($i)]=if($v -is [DBNull]){$null}else{$v}};$rows.Add([pscustomobject]$row)}}finally{$reader.Close()}
}finally{$connection.Close()}
$rows.ToArray() | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $OutputFile -Encoding utf8
Write-Output "Read $($rows.Count) DAX result rows."

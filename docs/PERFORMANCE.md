# Local model query observations

Measured 2026-11-29 on the populated native AeroInsight Desktop model using Microsoft's official ADOMD client. Each query ran three times sequentially over one open connection. The stopwatch spans ExecuteReader through complete row consumption; assembly loading, connection opening and JSON/file writing are excluded. No cache was cleared, so these are existing-session observations, not cold-cache tests.

| Query | Result rows | Observed minimum–maximum | Median |
|---|---:|---:|---:|
| Annual KPI reconciliation | 1 | 60.97–209.75 ms | 121.99 ms |
| Monthly reconciliation | 12 | 66.95–115.39 ms | 78.75 ms |
| Ten ranked routes, minimum 1000 eligible flights | 10 | 218.17–270.25 ms | 221.45 ms |

Raw observations: data/reference/query_timings.csv. Reproduce with scripts/benchmark_model.ps1 -Port <current-local-port>. Query definitions are tests/annual.dax, tests/monthly.dax and tests/routes.dax. These timings do not measure full visual rendering, browser/network latency, source refresh, peak memory or Service concurrency. They cannot establish Service capacity requirements or a performance SLA.

The saved import cache was approximately 120 MB; the first genuine PBIX export was 120,185,111 bytes, about 114.6 MiB. The full source is several GB uncompressed. Refresh can reread raw files for referenced dimension expressions. A controlled full-refresh benchmark and Power BI Performance Analyzer capture remain appropriate next checks.

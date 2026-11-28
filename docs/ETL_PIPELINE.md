# Power Query architecture

1. Download and extract the twelve official archives with scripts/download_data.ps1. Metadata and hashes are saved as each file completes.
2. Configure the single pDataFolder parameter. The source-controlled default is `C:/Data/AeroInsightBI/2025`; run `node scripts/build_project.mjs --local` for this checkout's actual raw folder. Restore the neutral default with `node scripts/build_project.mjs` before public source publication. Never publish a private path.
3. RawFlights is a nonloaded M expression. Folder.Files selects only the exact 2025 Reporting Carrier monthly CSV pattern and requires twelve files. Each file must contain every required field; extra source fields are ignored deliberately. CSV quoting is honored. Empty strings become null, with typed dates/numerics using en-US source conventions. Codes are trimmed and uppercased.
4. FactFlights adds explicit status, validity, arrival eligibility and attribution flags; it derives positive arrival minutes, directed route and origin-local scheduled departure bands. It retains all imported rows. Invalid records are flagged rather than silently deleted. Unneeded date/label duplication is removed from the fact.
5. Dimensions are extracted with uniqueness checks on stable IDs. DimDate is an explicit complete 2025 calendar, with correct month and weekday sorting.
6. Import-mode partitions load the fact and dimensions. RawFlights and the data-folder parameter do not become report tables.
7. scripts/verify_data.ps1 independently streams every raw CSV using the C# reference auditor, verifies hashes and writes aggregate reconciliation outputs. This utility is a QA reference, not a replacement for the Power Query model.

The full-year source is several GB uncompressed. Dimension extraction references the raw expression and can cause repeated reads during refresh; refresh duration must be measured on this machine. For larger deployments, persist validated dimension extracts and optimize repeated ingestion without removing flights. No live API, Python or database is a report dependency.

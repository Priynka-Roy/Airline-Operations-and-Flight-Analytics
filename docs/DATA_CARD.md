# Data provenance and scope

US Department of Transportation, Bureau of Transportation Statistics, Reporting Carrier On-Time Performance (1987–present), January–December 2025. The intended main grain is one official reported flight record, with no deduplication or arbitrary flight sampling.

- [Official directory of monthly archives](https://transtats.bts.gov/PREZIP/)
- [Official selection interface](https://transtats.bts.gov/DL_SelectFields.aspx?QO_fu146_anzr=b0-gvzr&gnoyr_VQ=FGJ)
- [2025 reporting directive](https://www.bts.gov/explore-topics-and-geography/modes/aviation/number-39-technical-directive-reporting-time)
- [BTS on-time reporting guidance](https://www.bts.gov/topics/airlines-and-airports/number-14-time-reporting)

The short table URL supplied in the request redirected to the BTS home page during investigation. The official directory exposes the twelve full monthly ZIP files. This implementation uses those files; the static archive endpoint does not offer column projection. Power Query selects the required columns before model loading. No Kaggle or other third-party copy is substituted.

`data/metadata/source_manifest.csv` records exact URLs, retrieval UTC times, year/month, archive and CSV filenames, byte sizes and SHA256 hashes. `schema_2025_MM.csv` preserves each actual header. Raw archives and extracted CSVs stay outside Git. The directory snapshot is source evidence rather than the analytical dataset.

Reporting obligations and carrier coverage restrict scope. Codes and labels can change; DOT carrier IDs and airport IDs are used as dimension keys. Government source material is attributed to BTS; no independent permission to relicense government data, trademarks or third-party content is asserted. MIT applies to original project code only.

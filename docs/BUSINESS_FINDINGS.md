# Source-verified business findings

Data: official BTS Reporting Carrier, January–December 2025. These findings were independently computed from all twelve raw CSVs. Power BI model reconciliation is a separate validation gate.

## Executive findings

- 7,001,619 reported flight records; 102,876 cancelled (1.47%); 19,258 diverted (0.28%).
- 6,879,485 ordinary completed records; one lacks arrival delay. 6,879,484 arrival-eligible flights, of which 5,344,846 were on time (77.69%) and 1,534,638 arrived 15+ minutes late (22.31%).
- Mean signed arrival delay: 8.50 minutes. Mean positive delay among flights arriving after schedule: 45.95 minutes. Early arrivals remain in the signed mean.
- Positive arrival delay: 118,781,929 minutes. The five reported categories have complete fields for all 1,534,638 eligible late arrivals; applicability outside that population differs.

## Monthly patterns

| Month | Reported flights | On-time / eligible | Cancelled / all |
|---|---:|---:|---:|
| 2025-01 | 539,747 | 81.21% | 3.02% |
| 2025-02 | 504,884 | 79.23% | 1.47% |
| 2025-03 | 600,872 | 80.41% | 1.15% |
| 2025-04 | 583,950 | 80.34% | 0.84% |
| 2025-05 | 605,648 | 76.40% | 1.05% |
| 2025-06 | 611,575 | 71.74% | 1.59% |
| 2025-07 | 631,428 | 71.11% | 2.45% |
| 2025-08 | 602,378 | 77.44% | 1.08% |
| 2025-09 | 562,439 | 83.37% | 0.51% |
| 2025-10 | 605,844 | 79.68% | 0.53% |
| 2025-11 | 570,550 | 79.44% | 2.49% |
| 2025-12 | 582,304 | 73.23% | 1.55% |

## Carrier comparisons

Codes are actual reporting-carrier codes, not marketing brands. Table requires at least 1000 eligible flights; route mix and seasonality differ. These are descriptive rates.

| Carrier code | Eligible flights | On-time rate | Cancellation rate |
|---|---:|---:|---:|
| HA | 79,335 | 82.72% | 0.82% |
| DL | 1,012,427 | 80.21% | 1.08% |
| OO | 825,202 | 79.28% | 1.41% |
| MQ | 291,835 | 78.96% | 2.24% |
| WN | 1,376,837 | 78.60% | 0.85% |
| NK | 191,191 | 78.59% | 1.50% |
| UA | 786,377 | 78.53% | 0.82% |
| YX | 334,043 | 78.49% | 3.26% |
| AS | 241,927 | 76.90% | 1.21% |
| G4 | 129,892 | 75.03% | 0.47% |
| AA | 952,841 | 74.29% | 1.82% |
| B6 | 226,703 | 73.85% | 1.65% |
| OH | 236,682 | 72.47% | 4.58% |
| F9 | 194,192 | 72.09% | 1.77% |

## Directed route investigation

Ten highest 15+ delay rates among routes with at least 1000 arrival-eligible flights. Volume threshold is explicit; this is not a causal or risk-adjusted airline ranking.

| Directed route | Eligible flights | 15+ delay rate |
|---|---:|---:|
| DCA -> HPN | 1,250 | 39.52% |
| DFW -> MSN | 1,065 | 37.93% |
| ASE -> DFW | 1,081 | 37.37% |
| HPN -> DCA | 1,267 | 37.10% |
| PHL -> SJU | 1,607 | 36.84% |
| DCA -> SAV | 1,009 | 36.57% |
| ORD -> FSD | 1,639 | 36.24% |
| ALB -> DCA | 1,173 | 36.23% |
| DFW -> SAN | 3,315 | 36.23% |
| DFW -> FAT | 1,384 | 36.13% |

## Questions worth investigating

Check whether elevated route rates persist across months and across carriers at a shared airport. Compare scheduled departure bands within similar origin–destination contexts. Investigate reported late-aircraft and carrier-attributed minutes alongside their reporting coverage. These are hypotheses for operational follow-up, not verified explanations or savings.

No costs, revenue effects, fuel savings, passenger satisfaction or actual interventions were measured. Official reporting coverage and the 2025 period limit generalization.

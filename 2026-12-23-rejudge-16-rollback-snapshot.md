# Rollback snapshot: the 16 jobs re-judged on 2026-12-23

Taken from Neon development just before `rejudge --write`. Job fields only (no descriptions, links or secrets). To restore: set each job back to the verdict below and recompute its Quality Gate row (revert the code, then run the re-judge command for these ids with `--write`; the restored verdict also comes back by re-running with the old code). Quality status of all 16 before: PUBLIC_READY.

| id | provider | title | location | countries | verdict before | evidence before |
|---|---|---|---|---|---|---|
| 971 | greenhouse | Senior Partner Sales Manager - India and Southeast Asia | Singapore (Hybrid) |  | eligible/IN_LOCATION | location: Singapore (Hybrid) |
| 10566 | smartrecruiters | F&B Attendant | KOTA BANDUNG, id | id | eligible/IN_LOCATION | location: KOTA BANDUNG, id |
| 10567 | smartrecruiters | IT Supervisor | KOTA BANDUNG, id | id | eligible/IN_LOCATION | location: KOTA BANDUNG, id |
| 10866 | smartrecruiters | Account Receivable Supervisor | KOTA BANDUNG, id | id | eligible/IN_LOCATION | location: KOTA BANDUNG, id |
| 11014 | smartrecruiters | F&B Service Internship | KOTA BANDUNG, id | id | eligible/IN_LOCATION | location: KOTA BANDUNG, id |
| 11015 | smartrecruiters | Front Office Internship | KOTA BANDUNG, id | id | eligible/IN_LOCATION | location: KOTA BANDUNG, id |
| 11016 | smartrecruiters | Culinary Internship | KOTA BANDUNG, id | id | eligible/IN_LOCATION | location: KOTA BANDUNG, id |
| 11017 | smartrecruiters | Housekeeping Internship | KOTA BANDUNG, id | id | eligible/IN_LOCATION | location: KOTA BANDUNG, id |
| 11381 | smartrecruiters | Growth Director - Client & Contractor Partnerships, Transportation, Europe & India | Glasgow, gb | gb | eligible/IN_LOCATION | location: Glasgow, gb |
| 11382 | smartrecruiters | Growth Director - Client & Contractor Partnerships, Transportation, Europe & India | Bristol, gb | gb | eligible/IN_LOCATION | location: Bristol, gb |
| 11383 | smartrecruiters | Growth Director - Client & Contractor Partnerships, Transportation, Europe & India | Leeds, gb | gb | eligible/IN_LOCATION | location: Leeds, gb |
| 11384 | smartrecruiters | Growth Director - Client & Contractor Partnerships, Transportation, Europe & India | Birmingham, gb | gb | eligible/IN_LOCATION | location: Birmingham, gb |
| 11385 | smartrecruiters | Growth Director - Client & Contractor Partnerships, Transportation, Europe & India | Manchester, gb | gb | eligible/IN_LOCATION | location: Manchester, gb |
| 11386 | smartrecruiters | Growth Director - Client & Contractor Partnerships, Transportation, Europe & India | London, gb | gb | eligible/IN_LOCATION | location: London, gb |
| 23065 | oracle | Asset Management – Singapore, SEA & India CAO Office – Associate | Singapore, Singapore | SG | eligible/IN_LOCATION | location: Singapore, Singapore |
| 23362 | smartrecruiters | Key Account Manager | Kağıthane, İstanbul, tr | tr | eligible/IN_LOCATION | location: Kağıthane, İstanbul, tr |

Reason text before (same for all 16): India is named in the location or title

Fingerprints taken at the same time (md5 of every other row; used to prove nothing else changed): other jobs d35a7385ff949c105542505a02f7d839, other quality rows 9e90a268c0a2baea500ebbcfc389aefe, other experience rows 8169eb85a330f6ad1c65b26b32444594, review decisions d41d8cd98f00b204e9800998ecf8427e, other eligibility history e0d71f90ee16b765b23d6fd9c13a0937.

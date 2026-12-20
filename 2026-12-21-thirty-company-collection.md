# Controlled collection: 30 companies into the development database

2026-12-21. Main at `e48e2cc`. **No code changed.** Manual collection only: no scheduling, deployment, closing, new infrastructure, Workday, classification changes, skill changes or merging of similar postings.

## Result in one line

3 runs of the same 30 companies. The first stored 1,551 new jobs, the second and third changed nothing for 29 companies, and one company that timed out in run 1 recovered in run 2. **No critical issue.**

## The 30 companies

12 providers, 3 already stored (Databricks, Inc42, DTCC) and 27 new, picked by hand from the earlier 65-company sample to cover every provider except Workday, small and large boards, and both complete and unknown list states.

| Provider | Companies |
|---|---|
| Greenhouse (6) | Databricks, Anthropic, Cloudflare, Elastic, Crunchyroll, Mixpanel |
| Lever (5) | Welo Global / Welocalize, HighLevel, Hive, Netomi, ASAPP |
| Ashby (4) | OpenAI, ElevenLabs, Poshmark, AiPrise |
| Keka (3) | Finnable, Medhavi, Inc42 |
| Oracle (3) | Chubb, NMIMS, DTCC |
| SmartRecruiters (2) | Ramboll, QAD |
| Recruitee (2) | Tether, Delta Capita |
| Personio, Teamtailor, Breezy, Rippling, Manatal (1 each) | Evora IT Solutions, BearingPoint India, Ruvixx, Rippling, AssetIntel |


## Runs

| | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| Time | 55 s | 42 s | 44 s |
| Requests | 679 | 680 | 680 |
| Created | 1,484 | 67 | **0** |
| Updated | 0 | 0 | **0** |
| Unchanged | 267 | 1,751 | 1,818 |
| Failed companies | 1 | 0 | 0 |
| Skipped (not open to India) | 3,638 | 3,650 | 3,650 |
| Rate-limited responses | 0 | 0 | 0 |

- The 67 created in run 2 are all HighLevel (see Failures). Everything else was unchanged.
- Run 3 wrote nothing at all, so the collection is **idempotent**: the same input gives the same stored data.
- Slowest companies in run 1: NMIMS 40 s (233 requests), Ramboll 38 s, Rippling 27 s, Welo 17 s, Chubb 17 s. Most others took 2–14 s.

## Job counts

| | Before | After |
|---|---|---|
| Jobs stored | 843 | **2,394** |
| Companies with jobs | 7 | 33 |
| Eligible (public) | 697 | 1,831 |
| Unclear | 146 | 563 |
| Workday jobs | 0 | 0 |

Fetched 5,389 postings in run 1; 1,751 were open to India or unclear and stored, 3,638 were left out. 2,394 = 843 + 1,484 + 67.

By company (stored): Finnable 304, NMIMS 231, Welo 177, Rippling 134, Ramboll 108, HighLevel 67, Anthropic 65, Cloudflare 60, Elastic 52, QAD 51, Medhavi 51, Tether 48, ElevenLabs 42, Chubb 35, OpenAI 31, BearingPoint 23, Evora 14, Netomi 13, Delta Capita 11, AiPrise 10, Mixpanel 8, AssetIntel 5, Crunchyroll 5, Poshmark 4, ASAPP 1, Ruvixx 1, Hive 0 (all 75 postings are outside India), plus the earlier 7 (Cloud Counselage 493, Databricks 169, DTCC 69, LinkedIn 33, Drivetrain 31, Inc42 29, Verisk 19).

## Completeness

| State | Companies |
|---|---|
| Complete | 16 |
| Unknown (no total or next page to check) | 12: all Ashby, Recruitee, Personio, Keka, Rippling and Breezy |
| Incomplete | 2: DTCC (Oracle counts 1 posting it never returns, as before) and HighLevel in run 1 (failed) |

Closing stayed off: nothing was closed, and the closing simulation showed "would close 0" for all 30.

Rippling lists 431 postings and the report shows 136 fetched. That is correct: the connector fetches full detail only for jobs whose place could be in India (134 stored, 2 left out).

## Failures

- **1 failure in run 1: HighLevel (Lever), "This operation was aborted".** The request hit the 10-second limit while other companies were being read in parallel. Read alone it took 2.5 seconds. The company was recorded as failed and nothing was written for it; the other 29 were unaffected, and run 2 stored its 67 jobs. No data was lost or damaged.
- No failed pages, failed detail requests, or rate limits in any run.

## Consistency checks

All passed unless noted.

- **Identity:** 2,394 jobs, 2,394 unique company-and-id pairs. No odd ids. No two jobs share an apply link. No description repeats across companies.
- **Original 843 jobs:** none changed, none gone, none closed.
- **Raw data:** one raw record per job (2,394 of 2,394 by count).
- **Titles and apply links:** none missing, except Manatal's 493 + 5 (known, by decision). Every link is on the employer's or its provider's own host.
- **Eligibility:** no stored status differs from today's classifier. 17 jobs (ElevenLabs 5, Tether 12) differ only in the reason code (`IN_COUNTRY` against `IN_ALTERNATE_LOCATION`), because the source's country list is not stored; the status is the same. No unclear job names an Indian place.
- **Experience:** no difference from today's classifier.
- **Held back as unclear on purpose:** 163 jobs where the posting disagrees with itself (Welo 101, Elastic 37, Tether 24, ElevenLabs 21). Example: Elastic #1106, location "Canada" plus "Distributed, Global".

## Observations (nothing changed)

| Severity | Provider | Observation |
|---|---|---|
| Medium | Lever, others | Parallel reading can push a normal request past 10 s (HighLevel). Recovers on the next run. A retry on timeout would be a small fix; I did not make it. |
| Medium | Keka (Finnable) | 241 of 304 jobs share a title and description with another job, with their own ids (e.g. "Collections Executive" 8 times in Hyderabad). Real separate postings; not merged. |
| Medium | Keka (Finnable) | 16 jobs have no description (the provider sends none) and 7 have no location. 1 has a 15-character description. |
| Low | Oracle (NMIMS), SmartRecruiters (Ramboll), Recruitee (Tether), Rippling, Greenhouse (Elastic) | Same-text repeats of 4–10 jobs each; not merged. |
| Low | Oracle (NMIMS) | 4 jobs have no description. |
| Low | Breezy (Ruvixx) | The one job has no description. |
| Known | Manatal | 493 eligible jobs have no apply link (Cloud Counselage 489 + AssetIntel 4), 27% of all eligible jobs. |

## Database growth

| | Before | After | Change |
|---|---|---|---|
| Database size | 19.3 MB | 50.0 MB | +30.7 MB |
| Jobs table | 4.9 MB | 19.2 MB | +14.3 MB |
| Raw source records | 4.0 MB | 19.7 MB | +15.7 MB |
| Experience requirement rows | 994 | 2,756 | +1,762 |
| Collection runs | 6 | 9 | +3 |
| Per-company run records | 16 | 106 | +90 |

About 20 KB per stored job, more than half of it raw source text. At that rate every 10,000 jobs adds roughly 200 MB. Neon's free tier is 500 MB (check your plan), which leaves room for about 23,000 jobs in total; a few hundred companies would pass that. The 90-day retention setting is not applied and nothing deletes anything.

## Not tested

Closing (off), real scheduling, concurrency beyond the existing limits, and Workday. The comparison to live providers was the repeat runs themselves, not a separate audit.

## Waiting for you

Nothing was changed. If you want, the timeout retry could be a small fix. The other items above are for your decision.

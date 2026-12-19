# Recommended classification improvements

Proposals only. Nothing has been changed. Counts are exact matches in the 46,128 saved jobs; the effect of a fix must be re-measured after implementing it.

## A. Clear fixes

| # | Change | Affects | Expected direction | Risk |
|---|---|---|---|---|
| 1 | Recognise "World Wide" and "World-Wide" | 198 | unclear to eligible | Low |
| 2 | Read "IN_<city>" (and "DE_<city>") location codes | 11 India, plus German codes | unclear to eligible / ineligible | Low |
| 3 | Use a place list for towns and cities, including UK towns | about 1,700 Pulse plus others | unclear to ineligible | Medium: names shared with Indian places must be checked |
| 4 | When the location is only Hybrid / In-Office / Distributed, use the provider's office list | 517 | unclear to ineligible or eligible | Low |
| 5 | When there is no location field, read an explicit "Location:" line | 54 India matches | unclear to eligible | Medium: needs tests against company head-office lines |
| 6 | Read "Based in: <countries>" lines | 76 | unclear to ineligible or eligible | Medium |

## B. Decisions needed from you

1. **Visa sponsorship or relocation offered, US or other foreign office.** Ineligible (today) or unclear? The reviewer used unclear.
2. **A country plus "Worldwide - Remote"** (Agency). Unclear (today) or eligible?
3. **A remote job tagged with one foreign country and no other statement.** Ineligible (today and in this review) or unclear? This decides many labels.
4. **Open to candidates worldwide with relocation, on-site abroad** (Agoda). Eligible today.
5. **US work-authorization boilerplate on a job located in India** (Vertiv). Eligible today.

## C. Before trusting the numbers

1. A person labels the jobs marked `needs_human_review`, plus a random 50 of the rest, without seeing either existing label. This measures how far the AI review can be trusted.
2. With your approval, fetch details for a random sample (for example 300) of the never-read SmartRecruiters and Oracle jobs, to estimate how many eligible jobs are being dropped. This needs live requests.
3. Re-run this audit's sample after any rule change, and draw a fresh sample too, so rules are not tuned to these 500.

## Suggested order

B (decisions), then A1, A2 and A4, then C2, then A3 with the place list, then A5 and A6.

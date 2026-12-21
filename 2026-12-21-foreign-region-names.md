# Fix: "Hajdú-Bihar" (Hungary) read as Bihar (India)

2026-12-21. Branch `fix/foreign-region-names`, commit `6e1c964`, **local only: not pushed or merged.** Only the India place matching changed; no other eligibility rule, no scheduling, closing or API behaviour.

## The bug

India matching looks for Indian state and city names inside a job's location. "Bihar" matched inside **Hajdú-Bihar**, a county in Hungary (Debrecen), so Emerson jobs located in Hungary (and Hungary plus Romania) were stored as `eligible` with the reason "India is named in the location".

## The fix

One small step in `isIndiaRelevant`: before looking for Indian names, known foreign look-alikes are removed from the text.

- **Hajdú-Bihar** in any spelling (`Hajdú-Bihar`, `HAJDÚ BIHAR`, `Hajdu Bihar`): the confirmed case.
- **US and Canadian towns written with their state or province code**: `Delhi, NY`, `Madras, OR`, `Calcutta, OH`, `Baroda, MI`, `Bombay, ON` and so on. Only an upper-case code counts; `Delhi, IN` (India's own code), `Delhi, Delhi` and `Madras, Tamil Nadu` stay Indian.
- A job that names such a place **and** a real Indian place is still India (for example Chandigarh listed beside Debrecen).

Nothing else was touched: Indian states and cities, the `City, in` format, work-authorisation and remote rules are as before.

## Similar false positives: what I checked

- **In the data:** I looked at every stored job that is eligible by location and whose text names a foreign country but not "India". Only Bihar showed up as a wrong match. The two other hits are legitimate (Coupang lists Bengaluru among Seoul; Mixpanel's title names India). The other group I flagged in the audit, jobs eligible although their country list lacks India (about 126), is legitimate.
- **By knowledge:** I added the towns that exist abroad with the same names and appear in US and Canadian address form. I did not add others without evidence (that would risk hiding real Indian jobs).

## Tests

6 new tests (indiaRelevance 4, eligibility 2): every Hajdú-Bihar spelling and the Emerson locations are not India and not eligible; Patna/Bihar, `Bihar, in`, Delhi, Madras, Calcutta and Baroda stay India; a mixed Hungary/India location stays eligible; US towns named like Indian cities are not India while the ISO and unrelated forms are. **ATS 481, database 2, API 20; typecheck passes.**

## Before and after on Neon

**Read-only replay of all 24,391 stored jobs** with the new rule against their stored verdicts: **24,352 unchanged, 39 change**, all Emerson, nothing else:

| Before | After | Jobs |
|---|---|---|
| eligible, in India (location) | ineligible, on-site abroad | 38 |
| eligible, in India (location) | ineligible, restriction abroad | 1 |

Legitimate jobs are untouched: Patna "Bihar" (Paytm) and "Bihar, in" (Miratech) stay eligible, and 311 of Emerson's jobs naming India remain eligible.

**Applied by collecting Emerson on Neon** (the board had moved on a little since the stored data, so the live numbers differ by one or two):

| | First write | Repeat |
|---|---|---|
| New jobs | 13 (new Emerson postings) | 0 |
| Updated | 38 | 0 |
| Hidden (eligible to ineligible) | 37 | 0 |
| Unchanged | 311 | 362 |

- Emerson now: 311 eligible, 37 ineligible, 21 unclear. All Neon jobs: 24,404 (20,182 eligible, 37 ineligible, 4,185 unclear). The 37 changed jobs have one history row each (eligible, in India; replaced).
- Of the 44 Emerson jobs with "Hajdú" in the place: **37 are now ineligible; 5 correctly stay eligible** (their list also names Chandigarh, India, with Hungary, Romania and others); **2 keep the old wrong verdict** because Emerson no longer lists them (jobs 19085 and 19172, each missed once). A collection only re-judges jobs the employer still lists. With closing off they stay as they are; they would close later, or can be re-judged if you want a "re-derive stored verdicts" command (not built).
- The earlier "44 Emerson jobs" figure was the number with Hajdú in the place; 39 of them were wrongly eligible, 5 were not.

## For your decision

1. Push and merge `fix/foreign-region-names` (`6e1c964`)?
2. Re-judge the 2 stale Emerson jobs now (a small command), or leave them for closing?
3. Production still needs a recollection of Emerson after this fix reaches it (nothing is on production yet).

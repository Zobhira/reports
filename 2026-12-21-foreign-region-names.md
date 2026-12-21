# Fix: "Hajdú-Bihar" (Hungary) read as Bihar (India): merged

2026-12-21. **Merged into main and pushed.** Branch `fix/foreign-region-names` (`6e1c964` the fix, `e006fb5` the re-judge command); merge commit **`f77e43a858dfff6e21fa58dcc9a3e9a4337f741e`**, which is the remote main. Only the India place matching changed; no other eligibility rule, no scheduling, closing or API behaviour.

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

## The two stale Emerson jobs (approved) and the merge

Jobs **19085** and **19172** are no longer listed by Emerson, so a collection could not re-judge them. A new small command does it from what is stored: `npm run rejudge -w @zobhira/ats -- --job 19085,19172` (dry run; `--write` applies). It takes explicit job ids only (at most 100), re-works the verdict from the stored title, place, countries and text, writes the old verdict to the history, updates the verdict, reason, evidence and the content fingerprint (so a later collection of the same job sees nothing new), and sets the update time. It does not close or delete anything and touches no other field.

| Job | Before | After | History |
|---|---|---|---|
| 19085 (Debrecen, Budapest, hybrid) | eligible, in India (location) | ineligible, on-site abroad | old verdict kept |
| 19172 (Debrecen, remote) | eligible, in India (location) | ineligible, restricted to places outside India | old verdict kept |

On Neon: dry run first; then write; a repeat reports both as unchanged and writes no second history row. A fingerprint over every other job (verdict, fingerprints, update times) was **identical before and after**, history rows went from 37 to 39, eligible jobs from 20,182 to 20,180, and neither job is closed (each still shows one missed collection). With these two, all 39 wrongly eligible Hungary jobs are corrected.

New tests (job store): re-judging changes verdict, reason and evidence and keeps the old verdict in history; a dry run writes nothing; a job already right and an unrelated job are untouched; an unknown id is reported; the repeat adds no history; and a later collection of the same job finds it unchanged. **Final tests: ATS 483, database 2, API 20; typecheck passes.**

Production: nothing of this is on production. After it gets the fix, Emerson needs recollecting there, and the re-judge command is available for any stored job the employer no longer lists.

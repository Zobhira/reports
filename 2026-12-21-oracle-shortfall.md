# Oracle boards short by 1–3 jobs

2026-12-21. Branch `fix/oracle-shortfall`, from `main` (`a97c7c2`). **Merged into `main` and pushed. Final commit: `c353593ea5f4a018368fbdf3a20c012eeba61d6a`.**

## Finding

The shortfall is **Oracle's own**, not a job lost by our connector.

Each affected board says it has N postings and returns N minus 1 to 3. The missing ones cannot be reached by any means tried:

- Position 67 of the DTCC board returns nothing when asked for on its own.
- Six sort orders, four page sizes, and stepping by window or by rows all give the same set.
- Repeated reads agree. (The board's total moved by one between reads, since it is live.)
- Removing `expand` makes Oracle return no postings at all.
- Nothing in our code filters the list; filtering happens only after it.

| Board | Stated | Returned |
|---|---|---|
| DTCC | 388 | 387 |
| JPMorganChase | 6,223 | 6,222 |
| Oracle | 3,408 | 3,405–3,406 |

The other 26 boards match their totals exactly.

## A real connector flaw, now fixed

A page asked for 200 comes back with 199. The connector then moved on by 199, so the next page read the last posting again. No job was lost, but it was wrong paging, and the evidence blamed paging ("list was cut short").

| | Before | Now |
|---|---|---|
| Next page starts | After the rows received | After the whole window (the server's `Limit`) |
| Server enforcing a smaller page | Handled | Still handled: a page far short of its window steps by what came back |
| Empty page, or one repeating what was read, before the total | Stopped quietly | Reported as a paging failure |
| Evidence for DTCC | "list was cut short; read 387 of 388; read 387 of 388" | "Oracle states 388 postings but returns 387: 1 counted and never returned" |

A comparison of both methods on all 29 boards gave the same postings, and stepping by window made no repeats.

## Status unchanged

Boards with withheld postings stay **incomplete**, so their jobs still cannot close. Marking them complete would risk closing a job that is merely hidden for a while. The question for you is below.

## Neon check

DTCC and Verisk written twice. 88 jobs stored; the second run changed nothing; the 755 jobs already stored are identical (none changed, removed or closed).

## Tests

Typecheck passed. ATS 436 of 436, database 2, API 20. Six new ones cover short pages, a withheld posting (reported as such, not as a paging cut), exact windows, a smaller enforced page size, an empty page before the total, and the incomplete verdict.

## Merge

- Merge commit `c353593` (fix commit `0d7e866`); the remote `main` matches it.
- On `main`: typecheck passed; ATS 436 of 436, database 2, API 20.
- **Boards with withheld postings stay incomplete** (JPMorgan, Oracle, DTCC). Closing is not enabled for them or anyone.

## Decision (made)

Keep these boards incomplete. Treating them as complete would risk closing a job that is only hidden for a while.

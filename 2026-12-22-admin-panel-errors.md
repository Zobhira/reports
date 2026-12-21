# Admin Panel errors on main `6d52e04`: findings and fix

2026-12-22. Branch `fix/admin-panel-errors` (commit `2296bbb`), built on main `6d52e04`. **Approved, pushed and merged:** merge commit **`a412f54ef2cce15668e1fa0fb29dbe89256724a0`** is the remote main (local and remote verified equal). Before merging: the branch changed 4 files only (the start-up note, its test, the panel message, the API entry point), the diff contained no settings values, passwords or keys, and ATS 484, database 2, API 46 tests, typecheck and the admin build all passed. No setting values from the local settings file appear in this report or in any commit. The admin security guard was not changed. The Eligibility Review UI was not started.

## What you saw (reproduced)

Opening the Admin Panel (port 5173) against the API that was already running on port 4000: **Dashboard** and **Collection runs** showed "The admin API did not answer...", **Registry health** and the Jobs list showed no data or the same message. Every request to `/admin/...` returned `404 {"error":"not_found"}`, while `/health` and `/companies/providers` answered normally.

## Root cause

**The running API process had the admin guard closed.** The guard answers 404 "not_found" for everything it refuses, and it opens only when `ENABLE_ADMIN_ROUTES=true` is in that process's environment (and NODE_ENV is not production, from this machine, not forwarded). Checks:

- **Code is fine:** the same main code started with the switch on (a second API on another port plus a second Admin dev server) answers all admin endpoints with 200 and the Dashboard, Jobs, Collection runs and Registry health pages load real Neon data with no page error and no failed API request.
- **Neon is fine:** every call returned data (summary about 3 s, the others under 1 s); no connection error.
- **Browser console:** only the 404 of the missing site icon (`/favicon.ico`), which is harmless and unrelated.
- **Environment:** the API's settings file (`apps/api/.env`, not in git) did **not contain** `ENABLE_ADMIN_ROUTES`, and the example file ships it as `false`. The API's dev command reads that file **only at start** (it does not reload when the file changes), so a switch set later, or set in another terminal, never reaches the already-running process. The Admin app's address setting and the allowed origin were correct. The earlier new Review endpoints are not involved.

So nothing in the pages or the API code was broken: the switch was simply not on in the process that served the panel, and nothing said so; the panel showed a vague message.

## Fix (no change to the guard)

1. **Start-up log line.** The API now prints, when it starts, whether the admin routes are on ("ON, for this machine only") or off, with the exact remedy ("set ENABLE_ADMIN_ROUTES=true in apps/api/.env and restart"), and notes production. The guard itself is untouched.
2. **Clearer panel message.** It now says the API must run on this machine with the switch on, to put it in `apps/api/.env` and **restart the API because the file is read only at start**, and that it never answers in production.
3. **Local setting added:** `ENABLE_ADMIN_ROUTES=true` was added to your local `apps/api/.env` (ignored by git, so nothing is committed). Nothing else in that file was changed.
4. **Tests:** a new test covers the start-up note and re-checks the guard: off by default, never in production, only from this machine, never when forwarded.

## What you need to do

**Restart the API you have running on port 4000** (stop it and run the dev command again). I did not stop it because I did not start it. After the restart its console shows "Admin routes: ON" and the panel works. I verified the new file setting alone opens the guard (a fresh API with only the file's value: admin endpoints 200; with the switch set to false in the shell: "OFF" note and 404; a request carrying a forwarding header: still 404).

## Verification

- Dashboard, Jobs, Collection runs, Registry health checked in Edge on real Neon data with the switch on: no error text, no page error, no failed requests (apart from the favicon).
- **Tests:** ATS 484, database 2, API 46 (2 new) pass; typecheck passes; admin build passes (output removed). My test servers were stopped; the one on port 4000 is yours and is still running.

## Next (not started)

Waiting for your instructions. The API on port 4000 still needs the restart described above.

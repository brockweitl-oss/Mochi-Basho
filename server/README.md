# Mochi Basho ranked server

Run from `server/` with Node 24 or later.

```sh
npm ci
npm test
npm start
```

Open [the local game](http://127.0.0.1:8787), choose **Head to head → Find ranked match**, and use a second browser profile for the opponent. The service serves the repository's built `index.html` and sound files. GitHub Pages serves the friendly code and invite-link modes. The ranked button appears on the server-hosted copy.

## Match rules and timing

Two players queue with device profiles. The oldest waiting player gets the closest available rating within a window that starts at 100 Elo and grows by five points per second. A new device starts at 1200. The winner of a best-of-three series earns Elo using K = 32. Leaving after pairing forfeits the series. If neither player readies up, the server closes the series without a rating change.

The match process consumes held controls and numbered actions, runs the shared combat simulation at 120 fixed ticks per second, and sends snapshots over WebSocket at 30 Hz. Both perspectives carry the same authoritative tick, mirrored scores, and an acknowledgement of the latest accepted action. The server caps charged attacks by the button hold time it actually observed. The browser sends button edges immediately and caps continuous input updates at 60 Hz. It can extrapolate positions briefly between snapshots. Network travel time still affects when an input reaches the match and when a player sees its outcome.

## Hosting and storage

Run one persistent Node process behind an HTTPS reverse proxy that forwards WebSocket upgrades on `/ranked`. Configure `PUBLIC_ORIGIN` to the exact HTTPS origin without a trailing slash. `HOST` and `PORT` default to `127.0.0.1` and `8787`. Set `RANKED_DB` to a writable file on a persistent volume. Keep its directory outside the web root. The server serves only the game and its sound assets.

Completed matches and both rating adjustments commit in one SQLite transaction. Active matches and the waiting queue live in memory. Restarting the process abandons unfinished matches. An HTTP-only cookie identifies each browser profile. Clearing it starts a new rating. Account recovery, cross-device identity and multi-region matchmaking would need additional services.

## Browser test

Start a local server, then run `python tests/browser.py` with Python Playwright and Chrome installed. `MOCHI_RANKED_URL` can point to another test instance. The test creates two fresh device profiles, adds 40–52 ms of delay each way on one connection, compares matching server ticks, verifies a keyboard grip command reaches the server, and checks the Elo award after a disconnect.

Set `MOCHI_TEST_SERIES=1` to also play a full 2–1 series through the browser controls and verify that both players can queue for another match.

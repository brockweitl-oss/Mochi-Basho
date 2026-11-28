# Mochi Basho — handoff note

Paste this whole note into a new chat with Claude and say "continue Mochi Basho".

## What it is
A cute, realistic, skill-based physics sumo game for phones. One HTML file. Owner: Brock (replies short, lead with the answer; verify facts before stating them; say when something is untested).

## Where it lives
- Public site (share this one): https://brockweitl-oss.github.io/Mochi-Basho/
- Repo: `brockweitl-oss/Mochi-Basho` (GitHub Pages serves `index.html` from `main`). Attach it with push access.
- Claude artifact (private to Brock): https://claude.ai/artifact/VXGYqnbguoApGbNP3qtaKF — republish `index.html` over the live version after every change.
- Publish both on every change.

## Source and build
All source is in `dev/` in the repo:
- `head.html` (CSS and markup), `sim.js` (physics, AI, all tuning in `TUNE` and `GRIP`), `career.js` (career, world, school, storylines), `ui.js` (rendering, input, HUD, sound, online, coach), `tail.html`.
- Build: `cat head.html sim.js career.js ui.js tail.html > index.html`
- Syntax check: `node -e "new Function(require('fs').readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0])"`
- Lines are very long. Never print whole files; search with small Python snippets. Never put `//` comments in the middle of a line when editing.

## Tests (in `dev/tests/`, run from a folder holding the built files)
- `node bal.js 300` — style matchups, AI v AI. Healthy range is about 40–60%.
- `node sweep.js` — every move against every counter; should report no flags.
- `node ctest.js 0.6` — scripted career to the top. `node stest.js` — school, storylines, who's who.
- `node ttest.js` — the four-beat combo and two-part throw.
- Browser (Playwright, serve with `python3 -m http.server 8765`): `shot25.py` quick bout, `shot27.py` career, `shot22.py` two-phone online with a mock connection, `shot29.py` lesson, `shot33b.py` fall frames, `shot36.py` school, `shot37.py` fight link, `shot38.py` grips released after a bout, `shot39.py` coach note.
- Nothing has ever been watched in motion or played by hand by Claude. Only stills and scripts.

## Rules Brock set
- No randomness in combat. Fix balance by changing numbers in `TUNE`, not special cases.
- No new pop-ups or hints on the match screen. Keep the vertical layout and current controls; ask before changing either.
- After a bout nobody celebrates: both return to their sides, bow, loser leaves, winner squats with the referee for the envelopes. Every match.
- No vibration.
- When Claude says "up next" or "still open", it finishes that task.

## What exists
- Combat: readable wind-ups (red = drive, blue = throw or pull), reads, set-ups, chains, one-two, "thrust, thrust, pull, throw", two-part throws, whiff punish, physical grips, spirit meter, last stand at the straw, signatures and blind spots.
- Wrestlers: body, belt and head are 3D solids in every state; thrown wrestlers rotate in true 3D. Standing arms and legs are still drawn tubes.
- Career: stable school (8 lessons that unlock moves) at the start; pace rises with rank (72% speed in the lowest division); 110 world wrestlers with career arcs, debut ages, histories, tournament records and stakes; a storyline on every bout card; title race, playoffs, ceremonies; Rivals page with Who's who and Hall of fame.
- After every bout: a Coach note (how you lost, what to notice, the counter, what he read, what to try).
- Online head to head on the public site: host creates a 4-letter code or sends a fight-me link (`?fight=CODE`); the host's phone runs the fight; the host's inputs are delayed by one measured round trip so both players are equal; ping shows on screen; records kept per friend.
- Saves: on the device, auto-backup every minute, copy and paste to move, restore buttons in How to play.
- Fight school on the title screen: 14 lessons including combos and "make him miss".

## Open work, in Brock's order
1. Real audio. Eleven recordings exist in Brock's ElevenLabs flow "Mochi Basho sounds". The workspace cannot download them. Brock must upload them to `snd/` in the repo as `crowd_loop, cheer, gasp, clash, slap, fall, stomp, salt, clappers, taiko` (.mp3). The public site loads them automatically. A bout music track and the referee's voice are not generated.
2. Art pass: arms and legs as 3D solids, the hall, menus, title screen, icon, bout cards that fit a phone.
3. Motion polish: needs Brock to say which moments look wrong.
4. Career payoff: a page per wrestler, retirement ceremonies, shareable career summary. Put the five combo lessons into the career as a second school term.
5. Replays: save and share a bout clip.
6. Online: confirm equal delay on real phones (ask for the ping each player sees), then rollback netcode. Quick match, ratings and cloud save need a small server; Brock has not decided.
7. Settings: left-handed controls, text size, a real settings screen.
8. Known lean: belt v pusher about 40%, giant v pusher about 60%.

## Git
Commit as `-c user.name="Claude" -c user.email="noreply@anthropic.com"`, push with `git -c push.negotiate=true push origin main`.

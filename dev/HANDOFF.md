# Mochi Basho — handoff note

Paste this whole note into a new chat with Claude and say "continue Mochi Basho".

## What it is
A cute, realistic, skill-based physics sumo game for phones and computers (touch or keyboard). One HTML file. Owner: Brock (replies short, lead with the answer; verify facts before stating them; say when something is untested).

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
- Nothing has ever been watched in motion or played by hand by Claude. Only stills and scripts (and one recorded replay clip, checked frame by frame).

## Rules Brock set
- No randomness in combat. Fix balance by changing numbers in `TUNE`, not special cases.
- No new pop-ups or hints on the match screen. Keep the vertical layout and current controls; ask before changing either.
- After a bout nobody celebrates: both return to their sides, bow, loser leaves, winner squats with the referee for the envelopes. Every match.
- No vibration.
- When Claude says "up next" or "still open", it finishes that task.

## What exists
- Combat: readable wind-ups (red = drive, blue = throw or pull), reads, set-ups, chains, one-two, "thrust, thrust, pull, throw", two-part throws, whiff punish, physical grips, spirit meter, last stand at the straw, signatures and blind spots.
- Wrestlers: body, belt and head are 3D solids in every state; thrown wrestlers rotate in true 3D. Standing arms and legs are shaded tapered capsules (2D), not yet true 3D solids.
- Career: stable school (8 lessons that unlock moves) at the start; pace rises with rank (72% speed in the lowest division); 110 world wrestlers with career arcs, debut ages, histories, tournament records and stakes; a storyline on every bout card; title race, playoffs, ceremonies; Rivals page with Who's who and Hall of fame.
- After every bout: a Coach note (how you lost, what to notice, the counter, what he read, what to try).
- Online head to head on the public site: host creates a 4-letter code or sends a fight-me link (`?fight=CODE`); the host's phone runs the fight; the host's inputs are delayed by one measured round trip so both players are equal; ping shows on screen; records kept per friend.
- Saves: on the device, auto-backup every minute, copy and paste to move, restore buttons in How to play.
- Fight school on the title screen: 14 lessons including combos and "make him miss".
- Computer play: full keyboard controls, key prompts, keycaps on the deck, keyboard legend beside the handheld on wide screens, Esc/P pause, Enter for menus.
- Settings: left-handed controls (stick right, buttons left).
- Layouts (`resize` in `ui.js`): portrait keeps the tall handheld with a bigger screen (thin bezels on phones) and the buttons anchored low; wide screens and landscape (`wide`: W > 1.15 H and W >= 560) put the screen in the middle, the stick in a left column, the buttons in a right column, and the keyboard legend above the stick. Fists, keycaps and the touch dead zone follow `FIST`, `STK`, `BT`, `SCR`.
- Save clip: after a bout, records the slow-motion replay as MP4/WebM to share (phone) or download (computer).

## Open work, in Brock's order
1. Real audio: installed in `snd/` (ElevenLabs). Still missing: a bout music track and the referee's voice.
2. Art pass: arms and legs as true 3D solids (now shaded capsules), menus, title screen, icon. Hall light and dust are done; bout card is Codex's.
3. Motion polish: needs Brock to say which moments look wrong.
4. Career payoff: a page per wrestler, retirement ceremonies, shareable career summary. Put the five combo lessons into the career as a second school term.
5. Replays: done (Save clip). Possible next: include crowd audio in the clip.
6. Online: confirm equal delay on real phones (ask for the ping each player sees), then rollback netcode. Quick match, ratings and cloud save need a small server; Brock has not decided.
7. Settings: left-handed controls done. Still open: text size.
8. Known lean: belt v pusher about 34–40% (bal.js 150 on 2026-11-28 gave 34%), giant v pusher about 61%. Fix in `TUNE` only.

## Working with Codex (two agents in one repo)
Brock runs Claude and Codex together on this repo; both edit `dev/` at the same time.
- Commit only your own hunks. Never `git add` a file the other agent is mid-way through (check `git diff` first). Build `index.html` from what you commit, not from the working tree.
- Pull with rebase before every push: `git pull --rebase origin main`.
- Claude has worked on: the renderer (`limb`, `bone`, `orb`, `motes`, hall light), keyboard/desktop play (`kbd`, `kt`, `keycap`, `legend`), left-handed layout (`lefty`), Save clip (`clip*`), all in `ui.js`; page meta tags in `head.html`.
- Codex has worked on: career bout card and wrestler folio, rematch, best-of-three, ranked server (`server/`), `packW` in `sim.js`.

### Controls rebuilt for competitive play (Claude, 2026-11-29)
- Computer controls are built like an FPS (Brock's request): left hand keyboard, right hand mouse. WASD move, Shift big step, Z light step, Space push (fires on press), F trip, Q/E hands, R or X let go. Mouse: left click = left hand, right click = right hand, middle click = trip. W/A/S/D held (pressed within 0.2 s before) with any attack button gives that heavy move at once; hold a button and drag the mouse 38 px to charge and swipe it. No arrow keys, C, J, K or L. Code: `BK`, `AIM`, `aimNow`, `chargeSwipe`, `keyDown`, `keyUp`, mouse handlers (`mdrag`) in `ui.js`; mouse buttons become virtual keys m0..m4.
- Xbox controller (standard mapping, Gamepad API, `pollPad` called at the top of `frame`): left stick / D-pad move, right stick aims the heavy move of the button pressed (or flick it while holding a button to charge), A push (Space), X left hand (Q), B right hand (E), Y trip (F), LB/RB let go (R), LT light step, RT big step, Start pause. Menus: D-pad or left stick moves focus, A clicks, B goes back, right stick scrolls. Before the bout A is the fists, X = thrust launch, left stick picks the launch style. Pad buttons are turned into synthetic key events (`padKey`) so keyboard and pad share one code path. Prompts and the legend switch to controller names (`padOn`, `mkKT`, `LEGENDP`).
- Tested with Playwright: real key presses and a mocked `navigator.getGamepads` (every heavy direction, flick-to-charge, dash, pause, menu focus). Never tested with a real controller.

### Keyboard and desktop play (Claude, 2026-11-28)
- On a computer (fine pointer, no touch) or after any key press, `kbd` is on: prompts go through `kt()` and name keys (Space, D at GO, J/K/Q/E + arrows, X). A touch switches back.
- Keycaps sit on the deck buttons; on wide screens a keyboard legend is drawn left of the handheld, outside the match screen.
- Esc or P pauses and resumes; Enter clicks the primary button of any menu; typing in a text box is never a move.
- New in-match text with "thumb", "swipe", "PUSH", "L HAND" and so on should be passed through `kt()`.

### Review notes for Codex (from Claude)
1. Folio links use `c.world.indexOf(e)`; retirement reuses the slot (`W0[i] = debut(...)`). Link by `e.id`, as the bout card already does.
2. Injury and fatigue chips are inside the collapsed "Form & scouting" details on the bout card; move them above the fold. Show the one-line title-race summary outside the details.
3. `wrestlerProfile` calls `arcOf` (uses `Math.random` the first time) then `keep()`: opening a profile writes the save. Seed arcs at world creation.
4. `.wrestler-link` is about 25 px tall; phones want about 44 px.
5. `server/node_modules` must stay out of git (add a `.gitignore`).

## Git
Commit as `-c user.name="Claude" -c user.email="noreply@anthropic.com"`, push with `git -c push.negotiate=true push origin main`.

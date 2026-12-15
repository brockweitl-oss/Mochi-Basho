# Mochi Basho production scorecard

[Play Mochi Basho](https://brockweitl-oss.github.io/Mochi-Basho/).

## Wrestlers in the clinch

[Stance close-up](preview/bout-stance.webp) · [Clinch close-up](preview/bout-clinch.webp)

These staged poses use the live WebGL renderer. The new torso has distinct chest, stomach and back contours. The hairline follows the head. As grips settle, the shoulders lean in and the outside elbow rises over the inside arm. Both renderers place pushing hands on separate parts of the chest.

Check the hand buttons for a slipping grip. With two grips, watch **BUMP** for the green **set** cue before committing. New host snapshots include recovery and thrust timers. Older hosts omit them, so guests may see an early readiness cue until the host updates.

| Check against `faa60a3` | Result |
| --- | --- |
| Game and server tests | 157 passed |
| Pose checks in Chromium | 56 rig poses, 172 palm samples and 168 mirrored limbs |
| Touch controls | 12 combinations of screen size, handedness and practice tips |
| Belt specialist wins against technicians, decided bouts | 62% → 59% with varied names, 67% → 64% with default signatures |
| Scripted career checks | 200 careers, 2,400 tournaments and 2,200 reloads |

The preferred grip now survives a change of AI mood for lighter technicians. Forced breaks and stamina rules still apply. Run `node dev/tests/matchups.cjs local 400 named` and `node dev/tests/matchups.cjs local 240` for the two schedules. The default matchup still favors belt specialists.

The staged clinch at 1030 × 620 submits 160,384 triangles across 14 calls for the pair including outlines, up from 143,280 across 12. Device frame rates and hosted ranked matches remain unverified.

## In your corner

From a career tournament or playoff card, choose **Bout plan**. Rehearse against a stablemate who copies your opponent’s style and difficulty. Rehearsals leave the draw and condition unchanged. First wave rewards timed thrusts, Inside line tests grip control and Second beat rewards a counter or recovery. The first, fourth and tenth official wins with each goal earn one-time XP awards. Auto bouts use the usual attributes.

Opponents now set up their signature techniques. Their profiles remember decisive meetings and career milestones. Withdrawals give the scheduled opponent a win without teaching him a counter. A roster wrestler who reaches a playoff keeps his regular record and remembers the extra meeting. In both renderers a sponsored winner takes the prizes from the referee’s fan.

| Check | Result |
| --- | --- |
| Game and server suites | 156 passed |
| 200 careers × 12 tournaments | 27,588 scripted bouts, 2,200 reloads and 5,400 stable visits |
| 4,000 seeded AI bouts with varied names | 92 rematches, zero timeouts |
| 2,400 seeded AI bouts with default signatures | 52 rematches, zero timeouts |
| Chromium | Career cards at 375, 844 and 1280 px. Touch launch, contact and prize handoff in Classic and 3D. |

Run `node dev/tests/matchups.cjs local 400 named` and repeat with `0120210` in place of `local`. Among decided bouts, belt specialists went from 40% to 52% against pushers and from 65% to 62% against technicians. Default signatures still favor belt over tech at 67%. These AI results guide playtesting. Human competition, physical phones and hosted ranked play still need separate verification.

## Footwork, counter practice and rival rematches

This update extends `ff48446`. Plant both feet and step toward your settled belt hand during the opening burst of an opponent’s drive to cut it short. A fresh or slipping grip transfers less force on a backstep. Running the rim only catches a nearby driver.

Try **Practice → Slip & Strike** for five timed shove counters. The **Last exchange** section on supported result cards shows up to six recent actions and the finish. Its clock stops at the decision.

After the original rival pact, three new stories can follow a losing streak, a successful change of tactics or a championship playoff. Each choice lasts through one official rematch. Practice and withdrawals leave the choice intact.

The WebGL renderer now bends the arm and leg surfaces across each joint. Tests cover 53 staged poses, foot planting, optional illustration mode, the mobile result cards and keyboard and touch counters. Use `python dev/tests/rig-motion.py`, `python dev/tests/bout-cards.py` and `python dev/tests/slip-drill.py` alongside the game and server suites.

## Live 3D bouts

This update extends `3a9e65d`. The studio's torso profiles and rounded meshes now move through a bout on a depth-tested WebGL layer. The renderer uses the same feet, grip states, throw paths and replay clock as the illustrated option. Settings → Bout wrestlers switches between the two. A failed graphics context falls back to the illustrated pair.

To interrupt a drive with SURGE, close the gap, settle a single grip and plant both feet. The button reads **set** at full leverage. A premature surge still spends stamina and commits your weight. Step toward an opponent who turned you to square up.

Run `python dev/tests/fight3d.py` for touch and graphics fallback checks, and `node --test dev/tests/surge.test.cjs` for timing, recovery and mirrored inputs. The combined game and server suite includes 113 tests. Physical mobile GPUs, public ranked play and every possible limb overlap remain unverified.

## Previous release

The comparison below covers `b56e6fe` to `3a9e65d`.

## Combat and opponent decisions

The table compares 240 simulated bouts for each pairing at skill 0.6. The first wrestler's win percentage excludes undecided bouts. Each row alternates east and west. Each bout starts with its own seed shared between builds. During that bout, changed decisions can advance the random stream differently. These numbers describe AI matchups. They do not establish human win rates or the strength of ranked players.

| Pairing | Previous win rate | Current win rate | Previous mean seconds | Current mean seconds | Previous undecided | Current undecided |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pusher vs pusher | 45% | 45% | 5.7 | 5.8 | 3 | 3 |
| Pusher vs technician | 42% | 41% | 3.0 | 3.0 | 8 | 8 |
| Belt vs pusher | 37% | 47% | 5.1 | 5.0 | 3 | 1 |
| Belt vs belt | 49% | 50% | 4.9 | 4.9 | 1 | 0 |
| Belt vs technician | 53% | 62% | 3.9 | 4.3 | 4 | 2 |
| Belt vs giant | 54% | 58% | 6.9 | 6.7 | 1 | 3 |
| Technician vs technician | 51% | 54% | 2.9 | 2.9 | 8 | 7 |
| Giant vs pusher | 59% | 56% | 5.3 | 5.3 | 7 | 6 |
| Giant vs technician | 49% | 49% | 4.1 | 4.1 | 11 | 9 |
| Giant vs giant | 47% | 54% | 6.7 | 6.9 | 6 | 8 |

Across 2,400 bouts per build, undecided results fell from 52 to 47. These include ties and the simulator’s time limit. Belt wrestlers now look for an opening after a thrust and favor a settled grip. Their results against pushers moved closer to even. The 62% win rate against technicians warrants more testing with different seeds and human players.

Reproduce with `node dev/tests/matchups.cjs b56e6fe 240` and `node dev/tests/matchups.cjs local 240`.

## Campaign and training

| Check | Result |
| --- | --- |
| 200 scripted career runs, 12 tournaments each | 2,400 tournament wraps, 2,200 save reloads, 5,400 stable visits |
| Story paths | 9 stories × 8 paths, with chapter and visit guards |
| Morning practice | 4 exercises × 4 levels × 3 rounds × 3 weights, both active and idle |
| Roster learning | Rival and individual world histories, including automated and playoff bouts |
| Character motion | 46 named finish profiles and 168 mirrored joint comparisons |
| Controls and display | Chromium phone and desktop layouts, legacy outfits, three full-look slots and peer cosmetics |

`node dev/tests/season-soak.cjs` uses scripted wins and losses with real career progression. It includes practice and competition. The tests cover the first two years of 200 different careers. They do not simulate 200 entire lifetimes.

Run `node --test dev/tests/*.test.cjs server/tests/*.test.cjs` for scoring, AI, save and server regressions. Run `node dev/tests/finishtest.js`, `python dev/tests/modelcheck.py`, `python dev/tests/wardrobe.py` and `python dev/tests/studio.py` for rendering checks.

## Visual review

[Explore the stable](preview/stable-grounds.webp) · [Morning medals](preview/medals.webp) · [3D study](preview/portrait-studio.webp)

The [portrait studio](portrait-studio.html) is a standalone WebGL experiment. Open it from the Wrestler tab to try your skin tone, belt color and an approximate build. It has four body shapes, a crouch control, keyboard and drag rotation and color options. It does not load career saves or replace the in-bout renderer. Remaining work includes joint blending at extreme poses, fight animation, mobile GPU performance and matching the saved outfits.

The career changes remain local to each player. Online checks used the local service and simulated peers. Real network latency, physical phones and live ranked sessions have not been tested for this release.

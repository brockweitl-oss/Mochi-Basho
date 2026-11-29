# Finish animation brief

Covers both wrestlers from the moment the losing fall or step-out starts. Physics, timings, HUD and ceremony are unchanged. Profiles live in `ui.js` (`finAdd`); test with `node dev/tests/finishtest.js`.

## Rules
- A finish reads by its axis. Throws arc and roll. Shoulder, hip and backward drops go end over end. Pulls end face down and slide. Twists stay low and turn on the long axis. Trips go over backwards with the attacked leg up. Collapses fold without flying.
- Lift: only a true throw gets height. Apex early for a snap (`skew` < 1), late for a carry or backward drop (`skew` > 1).
- Release and land: limbs flail in the air, reach a landing shape by touchdown, then give one damped wobble. Heavier impacts bounce more; collapses barely bounce.
- Parity: every sided value is multiplied by the fall's parity, so a mirrored bout draws a mirrored fall. Overarm and underarm pairs turn opposite ways.
- Standing man: a small follow-through, neutral again by 1.1 s of fall time. None when he never touched the loser.

## Which profile is used
The renderer names a fall from the winner's last technique at the moment of the fall, not from the announced kimarite.
- Throw or pull started with his back at the straw: `utchari`.
- No recent technique, no contact, not close: `tsukite`, `tsukihiza` or `koshikudake`.
- Otherwise the technique's own profile, else the coarse fall kind (`face`, `back`, `twist`, `crushb`).

## Exceptions and shared treatment
- Same motion: kakenage/nichonage; the five zori and body drops except kakezori; slap/tug; katasukashi/tsukiotoshi; kekaeshi/ketaguri; tsumatori/susotori; kubihineri/tokkurinage; kotehineri/kainahineri/sakatottari; uchimuso/sotomuso; kirikaeshi/nimaigeri; sotogake/uchigake/okurigake; komatasukui/sotokomata/omata; kozumatori/susoharai; watashikomi/mitokorozeme.
- Announced names that borrow a motion: hatakikomi, hikiotoshi, okurihikiotoshi use slap; tsuriotoshi and okuritsuriotoshi use slam; okurinage uses the underlying throw.
- Force-downs with no technique of their own (yoritaoshi, abisetaoshi, oshitaoshi, tsukitaoshi, okuritaoshi, kimetaoshi) use `back`, `crushb`, `face` or `twist`, chosen by fall direction. A technique used up to 1.2 s earlier can still colour them.
- Step-outs (yorikiri, oshidashi, tsukidashi, tsuridashi, okuridashi, okuritsuridashi, waridashi, kimedashi, hikkake, ushiromotare, isamiashi, fumidashi): one dying heel rock, harder after a thrust. They are not otherwise told apart.
- hansoku has no motion of its own.

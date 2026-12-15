/* ================= CAREER / STORY MODE ================= */
const BASHO = [['Hatsu', 'January', 'Tokyo'], ['Haru', 'March', 'Osaka'], ['Natsu', 'May', 'Tokyo'], ['Nagoya', 'July', 'Nagoya'], ['Aki', 'September', 'Tokyo'], ['Kyushu', 'November', 'Fukuoka']];
const DIV = [
  { name: 'Maezumo', b: 3 },
  { name: 'Jonokuchi', n: 25, b: 7, step: 5, lo: 0.04, hi: 0.12 },
  { name: 'Jonidan', n: 100, b: 7, step: 13, lo: 0.12, hi: 0.26 },
  { name: 'Sandanme', n: 80, b: 7, step: 9, lo: 0.26, hi: 0.40 },
  { name: 'Makushita', n: 60, b: 7, step: 6, lo: 0.40, hi: 0.56 },
  { name: 'Juryo', n: 14, b: 15, step: 1, lo: 0.56, hi: 0.68 },
  { name: 'Makuuchi', n: 17, b: 15, step: 1, lo: 0.68, hi: 0.84 }
];
const TITLES = { '0': ['Komusubi', 0.87], '-1': ['Sekiwake', 0.9], '-2': ['Ozeki', 0.94], '-3': ['Yokozuna', 1] };
const STABLES = [
  { name: 'Kazan', mean: 'Volcano', style: 'pusher', color: '#d9482e', boss: 'Stablemaster Kazan', senior: 'Hinotama', blurb: 'Thrusters. The loudest practice ring in town.', perk: 'Power training +30%. Start with more power.', m: { pow: 1.3 }, start: { pow: 8 } },
  { name: 'Mizuumi', mean: 'Lake', style: 'belt', color: '#2f6fb0', boss: 'Stablemaster Mizuumi', senior: 'Sazanami', blurb: 'Belt wrestlers. Patient hands, heavy hips.', perk: 'Technique training +30%. Start with more technique.', m: { tec: 1.3 }, start: { tec: 8 } },
  { name: 'Tsubame', mean: 'Swallow', style: 'tech', color: '#3d8f6b', boss: 'Stablemaster Tsubame', senior: 'Hayate', blurb: 'Small and quick. Footwork before breakfast.', perk: 'Balance training +30%. Start with more balance.', m: { bal: 1.3 }, start: { bal: 8 } },
  { name: 'Oyama', mean: 'Great mountain', style: 'giant', color: '#6b3fa0', boss: 'Stablemaster Oyama', senior: 'Donburi', blurb: 'Big eaters, bigger men. The pot is never empty.', perk: 'Gain weight 50% faster. Stamina training +30%. Start heavier.', m: { sta: 1.3, kg: 1.5 }, start: { sta: 5, kg: 9 } }
];
const MORN = [
  { k: 'teppo', n: 'Teppo pole', d: 'Strike the wooden pole until your palms sting. Power.', st: 'pow', f: 14 },
  { k: 'belt', n: 'Belt drills', d: 'Grips, throws and counters with a partner. Technique.', st: 'tec', f: 13 },
  { k: 'feet', n: 'Stomps and footwork', d: 'Leg stomps and low sliding steps. Balance.', st: 'bal', f: 12 },
  { k: 'push', n: 'Pushing rounds', d: 'Drive a heavier man across the ring, again and again. Stamina.', st: 'sta', f: 15 },
  { k: 'spar', n: 'Sparring: play it', d: 'A real practice bout with a stablemate. Everything improves, more if you win.', f: 16 },
  { k: 'degeiko', n: 'Train at your rival\'s stable', d: 'A real bout with your rival, away from the crowd. You both learn. Respect grows either way.', f: 18 },
  { k: 'lesson', n: 'Technique lesson', d: 'Learn a new technique in a drill with a partner. Unlocks moves.', f: 10 },
  { k: 'light', n: 'Light stretching', d: 'Take it easy. Fatigue down.', f: -10 }
];
const LESSONS = [
  [3, 'Hips first', 'A light tilt on the stick keeps your hips low. Low hips beat high hips, every time.', { bal: 3 }],
  [6, 'The inside hand', 'Fight for your favoured hand inside. Tap an outside grip to switch it in.', { tec: 3 }],
  [10, 'The pull', 'When he leans all his weight on you, a long red arrow shows at his feet. Pull then, not before.', { tec: 3 }],
  [14, 'At the straw', 'Both hands on the belt and drive. Tap to surge him over the edge.', { pow: 3 }],
  [18, 'Reading the wind-up', 'A quick thrust stuffs a heavy move while it winds up. Watch for the red ring.', { bal: 2, sta: 2 }]
];
const SK = [
  ['shove', 'Shove', 'PUSH, swipe toward him', 'A two-handed shove. Big, and it leaves you leaning.', 2],
  ['pull', 'Pull-down', 'PUSH, swipe away from him', 'Slap him down when he leans in.', 2],
  ['nodowa', 'Throat push', 'PUSH, swipe up', 'Stand him up by the chin.', 2],
  ['swat', 'Swat and arm catch', 'PUSH, swipe down', 'Knock his thrust aside, or catch the arm.', 2],
  ['shoot', 'Shoot inside', 'Free HAND, swipe toward him', 'Dive for the inside grip.', 2],
  ['throw', 'Belt throw', 'Gripping HAND, swipe down', 'The overarm and underarm throws.', 3],
  ['bpull', 'Belt pull', 'Gripping HAND, swipe away from him', 'Pulling throws and the force-down.', 3],
  ['lift', 'Lift', 'Get low with two firm grips. Tap BUMP, then swipe a hand ↑', 'A lift needs an opening, enough stamina and lower hips. If you charge with both hands inside, you twist instead.', 3, 'pow', 30],
  ['trip', 'Trips', 'Grab with both hands. Tap BUMP, then tap TRIP', 'Hooks and sweeps need a set-up. Move while he is rocking back. Swipe TRIP to choose the direction.', 3],
  ['arm', 'Arm and head throws', 'At close range with a free HAND, swipe away, up or down', 'Throws without the belt.', 3, 'tec', 30],
  ['legthrow', 'Leg throws', 'Grab with both hands. Tap BUMP, then swipe a hand toward him', 'Hook a leg while his weight is back. Keep hold of the belt through the turn.', 3, 'tec', 35],
  ['henka', 'Sidestep at the charge', 'Drag the left thumb up or down before you release', 'Jump aside as he charges.', 2, 'bal', 30],
  ['heavy', 'Heavy techniques', 'Grip inside with both hands. Hold L HAND for 0.6 s, tap R HAND to tug, then swipe L HAND ↓', 'Throw as he tips forward. You can also charge TRIP if you know it.', 4, 'tec', 45]
];
// Stable school: a new recruit's first days. Each lesson teaches one piece of the fight and unlocks a move when it is passed.
const SCHOOL = [
  { n: 'Drive him out', t: 'The first way to win. Charge, get your hands on him and walk him over the straw.', h: 'Hold both thumbs, release on GO. Tap PUSH to thrust, hold PUSH and the stick toward him to drive him out.', goal: 'win', un: 'shove' },
  { n: 'Pull him down', t: 'A man who leans on you can be slapped to the clay. This is the answer to every hard drive.', h: 'He leans into you. Swipe PUSH away from him to slap him down.', drill: 'pull', dummy: 'drive', un: 'pull' },
  { n: 'The one-two', t: 'Mashing does nothing. Two thrusts in a steady rhythm rock him back and open him up.', h: 'Tap PUSH, a short beat, tap PUSH again. Not fast: steady.', goal: 'onetwo', un: 'nodowa' },
  { n: 'Read his shove', t: 'Every heavy move loads before it lands. A red mark over his head is a drive. Use his weight.', h: 'Watch for the red ▶ over his head. As he loads the shove, swipe PUSH away from him.', goal: 'caught', dummy: 'shove', un: 'swat' },
  { n: 'Take the belt and throw', t: 'The belt is control. With a grip you can throw.', h: 'Tap a HAND and push the stick toward him to take the belt. Then swipe that HAND down.', drill: 'throw', un: 'throw' },
  { n: 'Read his throw', t: 'A blue mark is a throw or a pull. Sink and refuse it, and he is left open.', h: 'When the blue ↺ shows over his head, let go of the stick and sink before it lands.', goal: 'denied', dummy: 'throw', un: 'bpull' },
  { n: 'Set up, then finish', t: 'A naked throw is slow and weak. Move him first, then finish, and it comes out fast and strong.', h: 'Hold his belt. Tap that HAND to tug him forward, then swipe it down at once.', goal: 'combo', un: 'shoot' },
  { n: 'Graduation bout', t: 'A real bout against a junior stablemate. Everything you have learned, with nobody standing still for you.', h: 'Win the bout. Read the marks over his head and set up your finish.', goal: 'win', real: 1 }
];
const TEMPER = { steady: ['Steady', 'Plays it straight. Reads a little, feints a little.'], reader: ['Reader', 'He watches your wind-ups and answers them. Feint first, or set him up so the finish is too fast to read.'], bull: ['Bull', 'He commits to everything and never fakes. Read the colour over his head and punish it.'], trickster: ['Trickster', 'He shows a move and takes it back. Do not answer the first thing you see.'] };
const SIGN = { throw: 'the belt throw', pullthrow: 'the pulling throw', pull: 'the pull-down', shove: 'the shove', twist: 'the twist', lift: 'the lift', trip: 'the trip' };
const STUDY = { thrust: 'pushing and thrusting', pull: 'pull-downs', throw: 'throws', trip: 'trips', grab: 'belt grips' };
const SKST = { pusher: 'shove', belt: 'throw', tech: 'trip', giant: 'lift' }, STN = { pow: 'Power', tec: 'Technique', bal: 'Balance', sta: 'Stamina' };
const HOME = [['apt', 'Your own apartment', 60, 'A quiet place away from the dormitory. 4 less fatigue every week.'], ['kitchen', 'A proper kitchen', 40, 'Eating adds 40% more weight.'], ['treat', 'Treatment room', 50, 'Resting heals injuries a week faster.'], ['share', 'Elder share', 300, 'Lets you stay in sumo as an elder when you retire, and open your own stable.']];
const FAC = [['ring', 'Second practice ring', 120, 'All training +15% for your wrestlers.'], ['dorm', 'Bigger dormitory', 100, 'Room for four wrestlers instead of two.'], ['pot', 'Stable kitchen', 80, 'Your wrestlers gain weight 30% faster.'], ['clinic', 'Treatment room', 100, 'Clinic visits are free.']];
const BUILDS = [['Big for his age', { kg: 14, pow: 4 }], ['Quick feet', { bal: 7, kg: -4 }], ['Never gets tired', { sta: 7 }], ['Clever hands', { tec: 7 }], ['Farm strong', { pow: 7 }]];
const BOONS = { pow: ['Iron palms', 'Power +4'], tec: ['Clever hands', 'Technique +4'], bal: ['Rooted like a tree', 'Balance +4'], sta: ['Second wind', 'Stamina +4'], all: ['Whole body', 'Every stat +1.5'], heal: ['Deep sleep', 'Fatigue −30, injuries heal 2 weeks'], study: ['Flash of insight', 'Study an available move, or gain Technique when there is nothing to study'] };
const KCAT = {
  tsukaminage:'throw',okurinage:'throw',sokubiotoshi:'pull',okurihikiotoshi:'pull',
  ushiromotare:'push',okuridashi:'push',okuritaoshi:'push',
  tsuriotoshi:'belt',kimetaoshi:'belt',okuritsuridashi:'belt',okuritsuriotoshi:'belt',
  oshidashi: 'push', oshitaoshi: 'push', tsukidashi: 'push', tsukitaoshi: 'push', yorikiri: 'belt', yoritaoshi: 'belt', tsuridashi: 'belt', kimedashi: 'belt', abisetaoshi: 'belt', waridashi: 'belt', hatakikomi: 'pull', hikiotoshi: 'pull', tsukiotoshi: 'pull', katasukashi: 'pull', hikkake: 'pull', tottari: 'pull', utchari: 'throw' };
const EPI = { push: 'the Bulldozer', belt: 'the Vise', throw: 'the Whirlwind', pull: 'the Matador', trip: 'the Scythe' };
const ITEMS = [['charm', 'Shrine charm', 12, 'Calmer at the charge: steadier on your feet in the first moments of every bout.'], ['tape', 'Wrist tape', 18, 'Power +3% in every bout.'], ['belt', 'A well-worn practice belt', 22, 'Technique +3% in every bout.'], ['sandals', 'Good sandals', 10, '1 less fatigue every week.'], ['tonic', 'Stamina tonic', 6, 'One use. Walk into your next tournament with no fatigue.']];
const GOALCAT = { push: 'a push-out or thrust-down', belt: 'a belt force-out', throw: 'a throw', pull: 'a pull-down or slap-down', trip: 'a trip' };
// small scene illustrations for the story panels
// The same view from the shrine steps at low water, during repairs and on opening day.
function shrinePrint(stage) {
  const flood = stage === 1, dusk = stage >= 4, built = stage >= 3 || stage === 0;
  const bank = side => `<g transform="translate(${side ? 320 : 0},0) scale(${side ? -1 : 1},1)">
    <path fill="#283844" d="M0 0H13L25 35 51 24 33 36 20 45 17 80H0Z"/>
    <path fill="${dusk ? '#553248' : '#295455'}" d="M0 0H85Q106 16 77 15 76 27 51 21 46 35 20 30L0 46Z"/>
    <path fill="${dusk ? '#984145' : '#587a62'}" d="M18 0H98Q94 9 70 6 52 19 35 9Z"/>
    <path stroke="#392837" fill="none" stroke-width="1.5" d="M50 11V40"/>
    <rect x="43" y="32" width="14" height="20" rx="6" fill="${dusk ? '#ffd976' : '#ed6746'}"/>
    <path stroke="#f9ae59" d="M43 39H57M43 45H57"/><path stroke="#392837" stroke-width="3" d="M46 32H54M46 52H54"/>
  </g>`;
  return `<svg class="art" style="height:auto" viewBox="0 0 320 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="shrineSky" x2="0" y2="1"><stop stop-color="${flood ? '#60819c' : dusk ? '#774769' : '#73afa7'}"/><stop offset=".75" stop-color="${flood ? '#cacbca' : dusk ? '#ff9956' : '#ffe4a7'}"/></linearGradient></defs>
    <rect width="320" height="96" fill="url(#shrineSky)"/><circle cx="204" cy="34" r="22" fill="${flood ? '#dce0da' : '#ffe9ab'}"/>
    <path fill="#fff7ce" opacity=".65" d="M67 30H126L118 32H56ZM198 23H263L275 26H210ZM192 28H220L222 29H190Z"/>
    <path fill="#566780" d="M0 50L67 33 87 46 136 20 172 47 212 40 251 32 320 58V73H0Z"/>
    <path fill="#f7e7ce" d="M112 33L136 20 154 34 141 30 140 34 135 30 126 35 127 31Z"/>
    <path fill="#2e4c55" d="M0 39L44 51 78 42 107 57 155 50 191 57 223 47 244 52 265 40 320 57V80H0Z"/>
    <path fill="#b26d47" d="M0 64H320V96H0Z"/>
    <path stroke="#8f3632" stroke-width="7" d="M116 68L119 18M204 68L201 18M104 33H216M97 19H223"/>
    <path stroke="#f86d41" stroke-width="3" d="M114 64L117 18M202 64L199 18M104 31H216M97 17H223"/>
    <path fill="#32263a" d="M89 9Q160 17 231 9L225 17Q160 23 95 17Z"/><path stroke="#ffd77a" d="M94 13Q160 20 226 13"/>
    <path stroke="#e8b558" stroke-width="2" fill="none" d="M119 36Q159 50 201 36M142 42V47M178 42V47"/>
    <path fill="#302538" stroke="#f0bd67" d="M154 21H166V36H154Z"/><circle cx="160" cy="28" r="3" fill="#f0bd67"/>
    ${bank(0)}${bank(1)}
    ${flood ? '<path fill="#45718b" d="M0 72Q86 59 152 67T320 65V96H0Z"/><path fill="none" stroke="#94caca" d="M12 77Q69 72 134 78T277 76M116 85H211M264 82H300"/>' : '<ellipse fill="#793f3e" cx="160" cy="84" rx="106" ry="16"/><ellipse fill="#ebb166" cx="160" cy="79" rx="106" ry="16"/>'}
    <ellipse cx="160" cy="79" rx="83" ry="12" fill="${built ? '#ffd593' : 'none'}" stroke="#ffe4a8" stroke-width="3" stroke-dasharray="${built ? '14 1' : '56 12 9 16 46 35'}"/>
    ${built ? '<path stroke="#fff7d6" stroke-width="2" d="M147 75V83M173 75V83"/>' : ''}
  </svg>`;
}
function sceneArt(k, c1, c2) {
  const W = (b) => `<svg class="art" viewBox="0 0 320 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${b}</svg>`, sumo = (x, y, col, f, sc) => `<g transform="translate(${x},${y}) scale(${(f || 1) * (sc || 1)},${sc || 1})"><ellipse cx="0" cy="8" rx="15" ry="14" fill="#f3c9a0" stroke="#1d1a1f" stroke-width="2"/><rect x="-15" y="12" width="30" height="7" fill="${col}" stroke="#1d1a1f" stroke-width="1.5"/><circle cx="3" cy="-12" r="9" fill="#f3c9a0" stroke="#1d1a1f" stroke-width="2"/><path d="M-6 -16 q8 -9 16 -1 l-3 -6 q-7 -3 -13 7z" fill="#1d1a1f"/><circle cx="7" cy="-11" r="1.3" fill="#1d1a1f"/></g>`;
  const ring = `<ellipse cx="160" cy="74" rx="120" ry="16" fill="#e9cf9a" stroke="#b9912f" stroke-width="3"/>`;
  if (k === 'shrine') return W(`<rect width="320" height="84" fill="#bfe0f2"/><rect y="58" width="320" height="26" fill="#9bbf7a"/><path d="M96 60V22M224 60V22M84 22h152M90 32h140" stroke="#c0392b" stroke-width="7" fill="none" stroke-linecap="round"/>${ring}${sumo(132, 56, c1, 1, 0.8)}${sumo(190, 56, c2, -1, 0.8)}`);
  if (k === 'gate') return W(`<rect width="320" height="84" fill="#f6e3b8"/><rect x="60" y="20" width="200" height="64" fill="#7a5a3a"/><rect x="48" y="12" width="224" height="12" fill="#3b2b20"/><rect x="130" y="38" width="60" height="46" fill="#2a1d15"/><rect x="204" y="34" width="16" height="40" fill="#fbf6ea" stroke="#1d1a1f" stroke-width="2"/><path d="M208 40v28M214 40v28" stroke="#1d1a1f" stroke-width="2"/>${sumo(104, 62, c1, 1, 0.75)}`);
  if (k === 'night') return W(`<rect width="320" height="84" fill="#1b2140"/><circle cx="252" cy="22" r="13" fill="#fbf3c2"/><circle cx="60" cy="18" r="1.5" fill="#fff"/><circle cx="120" cy="30" r="1.2" fill="#fff"/><circle cx="190" cy="12" r="1.4" fill="#fff"/><rect y="66" width="320" height="18" fill="#2b2f4d"/><rect x="176" y="22" width="12" height="48" rx="4" fill="#8a6a45" stroke="#0e1020" stroke-width="2"/>${sumo(146, 54, c1, 1, 0.85)}<path d="M166 40l8 -3M166 48l9 1" stroke="#fbf3c2" stroke-width="2"/>`);
  if (k === 'clinic') return W(`<rect width="320" height="84" fill="#e6f0ee"/><rect x="200" y="12" width="70" height="36" fill="#bfe0f2" stroke="#8aa" stroke-width="3"/><rect x="60" y="52" width="150" height="14" rx="5" fill="#fff" stroke="#8aa" stroke-width="2"/><rect x="56" y="64" width="158" height="6" fill="#8aa"/>${sumo(96, 44, c2, 1, 0.7)}<circle cx="236" cy="66" r="7" fill="#f08a24"/><circle cx="250" cy="68" r="7" fill="#f08a24"/>`);
  if (k === 'duel') return W(`<path d="M0 0h170l-30 84H0z" fill="${c1}"/><path d="M170 0h150v84H140z" fill="${c2}"/><path d="M168 0l-12 38h14l-16 46" stroke="#fff" stroke-width="5" fill="none"/>${sumo(84, 44, c1, 1, 1.15)}${sumo(240, 44, c2, -1, 1.15)}`);
  if (k === 'boss') return W(`<rect width="320" height="84" fill="#16161d"/><path d="M0 84L160 0l160 84z" fill="#22222c"/><g transform="translate(160,52) scale(1.7)"><ellipse cx="0" cy="8" rx="15" ry="14" fill="#0b0b10"/><circle cx="2" cy="-12" r="9" fill="#0b0b10"/><path d="M-7 -16 q9 -10 17 -1 l-3 -6 q-8 -3 -14 7z" fill="#0b0b10"/><circle cx="0" cy="-12" r="1.5" fill="#ff4a3a"/><circle cx="6" cy="-12" r="1.5" fill="#ff4a3a"/></g>`);
  if (k === 'cup') return W(`<rect width="320" height="84" fill="#fff3c9"/>${Array.from({ length: 14 }, (_, i) => `<path d="M160 44L${160 + Math.cos(i / 14 * 6.283) * 200} ${44 + Math.sin(i / 14 * 6.283) * 200}" stroke="#ffd97a" stroke-width="9"/>`).join('')}<path d="M138 18h44v14a22 22 0 0 1-44 0zM154 52h12v10h-12zM144 62h32v8h-32z" fill="#e8b93a" stroke="#1d1a1f" stroke-width="2.5"/><path d="M138 22h-12a10 10 0 0 0 12 12M182 22h12a10 10 0 0 1-12 12" stroke="#1d1a1f" stroke-width="2.5" fill="none"/>`);
  if (k === 'burst') return W(`<rect width="320" height="84" fill="${c1}"/>${Array.from({ length: 18 }, (_, i) => `<path d="M160 42L${160 + Math.cos(i / 18 * 6.283) * 220} ${42 + Math.sin(i / 18 * 6.283) * 220}" stroke="rgba(255,255,255,${i % 2 ? 0.35 : 0.15})" stroke-width="12"/>`).join('')}${sumo(160, 44, '#fff', 1, 1.2)}<path d="M120 22l6 6M200 22l-6 6M112 50h9M199 50h9" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`);
  if (k === 'sheet') return W(`<rect width="320" height="84" fill="#efe3c8"/><rect x="92" y="6" width="136" height="72" fill="#fbf6ea" stroke="#1d1a1f" stroke-width="2.5" transform="rotate(-3 160 42)"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${108 + i * 13} ${14 + (i % 3) * 3}v${26 + (i % 4) * 9}" stroke="#1d1a1f" stroke-width="${i < 2 ? 4 : 2}" transform="rotate(-3 160 42)"/>`).join('')}<circle cx="212" cy="64" r="7" fill="#c0392b"/>`);
  if (k === 'home') return W(`<rect width="320" height="84" fill="#f7c9a0"/><circle cx="250" cy="60" r="22" fill="#f08a24"/><rect y="60" width="320" height="24" fill="#6f8f5a"/><path d="M96 60V36l34 -18 34 18v24z" fill="#fbf6ea" stroke="#3b2b20" stroke-width="3"/><path d="M88 38l42 -22 42 22" stroke="#3b2b20" stroke-width="5" fill="none"/><rect x="122" y="44" width="16" height="16" fill="#3b2b20"/>`);
  return W(`<rect width="320" height="84" fill="#2b2f4d"/>${Array.from({ length: 22 }, (_, i) => `<circle cx="${10 + i * 14.5}" cy="${12 + (i % 3) * 7}" r="5" fill="${['#e9b7a0', '#f2d0b0', '#d9a78c'][i % 3]}"/>`).join('')}<rect y="32" width="320" height="6" fill="#6a3fa5"/>${ring}${sumo(132, 56, c1, 1, 0.8)}${sumo(190, 56, c2, -1, 0.8)}`);
}
const ACH = [['firstwin', 'First blood', 'Win a bout in career'], ['kk', 'Kachi-koshi', 'Finish a tournament with a winning record'], ['allin', 'Seven for seven', 'Go 7–0 in a lower division'], ['zensho', 'Perfect fifteen', 'Go 15–0'], ['juryo', 'Heaven', 'Reach Juryo'], ['makuuchi', 'Inside the curtain', 'Reach Makuuchi'], ['sansho', 'Special prize', 'Win any special prize'], ['triple', 'Triple crown', 'Win all three special prizes in a career'], ['kinboshi', 'Gold star', 'Beat the yokozuna as a maegashira'], ['yusho', 'Champion', 'Win any championship'], ['topcup', 'The Emperor\'s Cup', 'Win the top-division championship'], ['ozeki', 'Ozeki', 'Reach ozeki'], ['yokozuna', 'Yokozuna', 'Reach yokozuna'], ['rival10', 'Old friend', 'Beat your rival 10 times'], ['prodigy', 'Giant killer', 'Beat the prodigy'], ['dethrone', 'The mountain falls', 'Beat the prodigy three times'], ['tech5', 'Student', 'Learn 5 techniques'], ['techall', 'Master of 13', 'Learn every technique'], ['lvl10', 'Level 10', 'Reach level 10'], ['lvl25', 'Level 25', 'Reach level 25'], ['nemesis', 'Nemesis', 'Face the same opponent 10 times'], ['iron', 'Iron man', 'Fight 30 tournaments in one career'], ['dojo', 'Stablemaster', 'Open your own stable'], ['pupil', 'Passing it on', 'Raise a pupil to Juryo'], ['book30', 'Collector', 'Stamp 30 techniques in the book']];
const ACTS = [['Act I', 'The Bottom Rung', 'Chores before dawn, rice after everyone else, and a ring where nobody is watching yet.'], ['Act II', 'The Climb', 'Two hundred men want the same few places. Most of them will never be paid a single coin.'], ['Act III', 'Heaven', 'A salary. A silk belt. Juniors to carry your bag. And fifteen bouts every tournament to keep it.'], ['Act IV', 'Inside the Curtain', 'The top division. The hall is full, and every man in it can beat you.'], ['Act V', 'The Mountain', 'One rank from the top. The air is thin up here, and someone is already standing on the summit.']];
const actOf = r => r.d <= 2 ? 0 : r.d <= 4 ? 1 : r.d === 5 ? 2 : r.n >= -1 ? 3 : 4;
const NAME_A = ['Mikan', 'Mochi', 'Kuri', 'Yuzu', 'Goma', 'Momo', 'Kaki', 'Anko', 'Soba', 'Miso', 'Ume', 'Nori', 'Kinako', 'Matcha', 'Tofu', 'Sato', 'Azuki', 'Negi'];
const NAME_B = ['maru', 'yama', 'umi', 'fuji', 'nishiki', 'ryu', 'shio', 'zakura', 'kaze', 'nosato', 'hikari', 'arashi'];
const FOE_COL = ['#e2557a', '#2f3b52', '#8a5a2b', '#3d8f6b', '#6b3fa0', '#d9486e', '#4b6cb7', '#b23a2e', '#c9a227', '#317a86', '#7a4a8c', '#5b6b2f'];

function opponentFigure(f) {
  return { skin: f.skin, belt: f.color, trait: f.trait, shp: f.shp, sek: f.sek, sc: clamp(0.88 + (f.mass - 96) / 400, 0.84, 1.08), mood: 'neutral' };
}
function cardArt(figs, bg) {
  const spec = encodeURIComponent(JSON.stringify({ bg, figs }));
  return `<canvas class="match-art" width="640" height="224" data-spec="${spec}" aria-hidden="true"></canvas>`;
}
function matchBill(p, f, playerFigure, opponent = opponentFigure(f)) {
  return `<div class="match-bill">${cardArt([Object.assign({}, playerFigure, { x: 0.25, label: '' }), Object.assign({}, opponent, { x: 0.75, label: '' })], f.rival || f.boss ? 'duel' : 'hall')}
    <div class="match-names"><div><b>${p.name}</b><small>${p.mass} kg</small></div><em>vs</em><div><b>${f.name}</b><small>${f.mass} kg</small></div></div></div>`;
}

function mkCareer(api) {
  const rr = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const S = () => api.save(); let c = null, mute = false;
  const show = h => { if (!mute) api.show(h); };
  const dj = () => S().dojo || null;
  const sync = () => { c = S().career || null; if (c && c.hist && !c.arc) extras(c); if (c && c.hist && !c.world) { c.world = mkWorld(); c.prz = c.prz || { op: 0, fs: 0, te: 0 }; c.kin = c.kin || 0; } if (c && !c.skp) c.skp = {}; if (c && !c.sk) { c.sk = {}; c.skp = {}; c.home = c.home || {}; if (c.rank.d >= 3) for (const k of SK) c.sk[k[0]] = 1; else c.sk[SKST[stb().style]] = 1; } };
  const keep = () => { if (mute) return; S().career = c; api.store(); };
  function extras(w) { if (w.age == null) { const y = Math.floor(w.hist.length / 6); w.age = 15 + y; w.cm = Math.round(168 + Math.random() * 8 + Math.min(4, y) * 2.6); } w.xp = w.xp || 0; w.lvl = w.lvl || 1; w.chap = w.chap || w.hist.length; w.arc = w.arc || { resp: 0, slump: 0, hot: 0 }; w.bv = w.bv || [0, 0]; w.kw = w.kw || { push: 0, belt: 0, throw: 0, pull: 0, trip: 0 }; if (!w.boss) w.boss = { name: pick(['Kurogane', 'Onigashima', 'Raiden', 'Hagane', 'Tetsuzan']), color: '#2b2b33', trait: 'boss' }; return w; }
  const need = () => 50 + 30 * c.lvl;
  // a persistent world of wrestlers who climb, age, retire and remember you
  function mkWorld() { const W0 = []; for (let i = 0; i < 110; i++) W0.push(newcomer(Math.pow(Math.random(), 1.15) * 0.94 + 0.02, null)); return W0; }
  // Persist the serial across reloads. The old clock counter wrapped at 100 in a 110-man draw.
  function nextWorldId() {
    if (c.worldSerial == null) c.worldSerial = Math.max(0, ...(c.world || []).map(e => e.id || 0));
    return ++c.worldSerial;
  }
  function newcomer(lv0, age0) { const q = Math.random(); return { id: nextWorldId(), name: genName(), arche: q < 0.34 ? 'pusher' : q < 0.68 ? 'belt' : q < 0.86 ? 'tech' : 'giant', lv: lv0, age: age0 || Math.round(16 + lv0 * 13 + Math.random() * 4), color: pick(FOE_COL), trait: pick(TRAITS), seed: Math.random(), skin: pick(['#f3c9a0', '#eebf94', '#f9dcc0', '#d9a06c']), mo: rr(-8, 8), yw: 0, yl: 0, yu: 0 }; }
  const debut = e => { e.deb = e.age; e.bn = 0; e.kk = 0; return e; };
  const worldDivision = level => {
    for (let d = 6; d > 0; d--) if (level >= DIV[d].lo) return d;
    return 0;
  };
  const worldDate = m => 'Y' + m.y + ' ' + BASHO[m.b][0];
  const decisiveLine = m => m.duel === 1 ? 'He secured his winning record against you.' :
    m.duel === -1 ? 'You handed him his ' + ({2:'second',4:'fourth',8:'eighth'}[Math.ceil((m.w + m.l) / 2)]) + ' loss.' : '';
  function worldLine(m) {
    const story = {
      salary: 'Earned a salary in Juryo.', top: 'Broke into Makuuchi.',
      lost: 'Dropped out of Juryo and lost his salary.', down: 'Fell from Makuuchi to Juryo.',
      back: 'Won his salary back in Juryo.', return: 'Fought his way back to Makuuchi.',
      sweep: 'Finished unbeaten.', retired: 'Cut his topknot at ' + m.age + '.'
    }[m.kind];
    return [m.w + '–' + m.l + '.', decisiveLine(m), story].filter(Boolean).join(' ');
  }
  function worldHeadline({m, setback}) {
    if (!setback) return worldLine(m);
    return worldLine(m) + ' He fell out of ' + (m.kind === 'back' ? 'Juryo' : 'Makuuchi') +
      ' in ' + worldDate(setback) + '.' + (setback.duel ? ' ' + decisiveLine(setback) : '');
  }
  function rememberWorld(e, from, duel, retired) {
    const to = worldDivision(e.lv), peak = Math.max(e.highDiv || 0, from);
    e.highDiv = Math.max(peak, to);
    const [w,l] = e.rec;
    const kind = retired ? 'retired' :
      to === 6 && from < 6 ? (peak === 6 ? 'return' : 'top') :
      to === 5 && from < 5 ? (peak >= 5 ? 'back' : 'salary') :
      from >= 5 && to < 5 ? 'lost' : from === 6 && to === 5 ? 'down' :
      !l && w >= 7 ? 'sweep' : '';
    if (!kind && !duel) return;
    const m = {y:c.year, b:c.bi, w, l, kind, duel};
    if (retired) m.age = e.age;
    const log = e.moments || (e.moments = []);
    log.unshift(m);
    // Keep the last decisive meeting even if we spend years in different divisions.
    if (log.length > 6) log.splice(log.findIndex(x => x.duel) === 6 ? 5 : 6, 1);
    return m;
  }
  function worldTick(q) {
    // Title contenders fight their own schedule. Keep the record displayed
    // on the final leaderboard, even if the champion needed a playoff.
    for(const row of c.t?.race||[]){
      if(row.wid==null)continue;
      const e=c.world.find(x=>x.id===row.wid && x.name===row.n);
      if(!e || e.liveRecord)continue;
      const n=c.t.n,l=Object.keys(row.L).length;
      e.liveRecord={n,w:n-l,l,duel:0};
    }
    const W0 = c.world, aging = c.hist.length % 6 === 0, news = [], seen = new Set();
    let farewell;
    for (let i = 0; i < W0.length; i++) {
      const e = W0[i], from = worldDivision(e.lv), meetings = e.yw + e.yl;
      // Repair legacy duplicates only after the tournament's saved opponents have settled.
      if (seen.has(e.id)) e.id = nextWorldId();
      seen.add(e.id);
      if (aging) e.age++;
      const g2 = e.age < 20 ? rr(0.008, 0.045) : e.age < 25 ? rr(-0.006, 0.03) : e.age < 30 ? rr(-0.016, 0.014) : rr(-0.04, 0.004);
      const duel = grow(e, g2, from);
      const retired = (e.age >= 33 && Math.random() < 0.14 * (e.age - 32)) || (e.age >= 26 && e.lv < 0.12 && Math.random() < 0.25) || (e.arc === 'never' && e.age >= 22 && Math.random() < 0.14);
      const m = rememberWorld(e, from, duel, retired);
      const personal = retired && meetings >= 4;
      if (personal && !farewell) farewell = e;
      if (m && (!retired || personal || e.highDiv >= 5 || e.moments.some(x => x.duel))) {
        const drop = m.kind === 'back' ? 'lost' : m.kind === 'return' ? 'down' : null;
        const setback = drop ? e.moments.find(x => x.kind === drop) : undefined;
        const priority = personal ? 5 : duel || setback?.duel ? 4 : meetings ? 3 : drop ? 2 : 1;
        news.push({id:e.id, name:e.name, m, priority, setback});
      }
      if (!retired) continue;
      if ((e.pk || e.lv) >= 0.8 || personal || e.highDiv >= 5 || e.moments.length > 1 || duel) {
        (c.hof = c.hof || []).push({ n:e.name, a:e.age, bn:e.bn || 0, kk:e.kk || 0, arc:e.arc, yw:e.yw, yl:e.yl, pk:e.pk || e.lv, moments:e.moments });
        if (c.hof.length > 30) c.hof.shift();
      }
      W0[i] = debut(Math.random() < 0.12 ? newcomer(rr(0.28, 0.42), 22) : newcomer(rr(0.01, 0.06), 15 + Math.floor(Math.random() * 3)));
    }
    c.worldNews = news.sort((a,b) => b.priority - a.priority).slice(0, 2);
    if (!q || mute || !c.worldNews.length) return;
    if (farewell) {
      const h = farewell, memory = h.moments.find(x => x.duel);
      const note = memory ? worldDate(memory) + ' · ' + decisiveLine(memory) : h.yw > h.yl ? 'He told a reporter you were the one he could never solve.' : 'He sent you a short note: "Do not let them push you around."';
      q.push(['The ranking sheet', h.name + ' retires', h.name + ' has cut his topknot at ' + h.age + '. You met ' + (h.yw + h.yl) + ' times: ' + h.yw + '–' + h.yl + '.¶' + note]);
      return;
    }
    q.push(['The ranking sheet', 'Around the stables', c.worldNews.map(x => '<b>' + x.name + '</b> · ' + worldHeadline(x)).join('¶')]);
  }
  // Every wrestler on the sheet has his own kind of career: some never make it, some are legends, some go up and down.
  function seedHist(e) { if (e.deb != null) return; const d0 = Math.min(e.age, 15 + Math.floor(Math.random() * 4) + (Math.random() < 0.12 ? 4 : 0)), n = Math.round((e.age - d0) * 6 * rr(0.8, 1)); e.deb = d0; e.bn = Math.max(e.bn || 0, n); e.kk = Math.max(e.kk || 0, Math.round(e.bn * clamp(0.3 + e.lv * 0.4, 0.2, 0.75))); }
  function arcOf(e) { seedHist(e); if (!e.arc) { const q = Math.random(); e.arc = e.lv > 0.8 ? (q < 0.5 ? 'legend' : q < 0.8 ? 'prodigy' : 'fade') : q < 0.1 ? 'prodigy' : q < 0.16 ? 'legend' : q < 0.44 ? 'journey' : q < 0.62 ? 'yoyo' : q < 0.74 ? 'late' : q < 0.9 ? 'never' : 'fade'; if (e.arc === 'fade' && e.age < 26) e.arc = 'yoyo'; e.cap = Math.max(e.lv, { prodigy: rr(0.8, 0.97), legend: rr(0.86, 0.975), journey: rr(0.4, 0.7), yoyo: rr(0.5, 0.85), late: rr(0.6, 0.9), never: rr(0.1, 0.35), fade: rr(0.5, 0.8) }[e.arc]); e.pk = Math.max(e.pk || 0, e.lv + (e.arc === 'fade' ? rr(0.08, 0.2) : 0)); } return e.arc; }
  function grow(e, g2, from) { const a = arcOf(e); let g3 = g2;
    if (a === 'prodigy') { if (e.age < 24) g3 = rr(0.03, 0.08); } else if (a === 'legend') g3 = e.age < 27 ? rr(0.012, 0.05) : e.age < 34 ? rr(-0.006, 0.01) : g2;
    else if (a === 'journey') g3 = (e.cap - e.lv) * 0.25 + rr(-0.02, 0.02); else if (a === 'yoyo') g3 = rr(-0.07, 0.07) + (e.cap - 0.15 - e.lv) * 0.1;
    else if (a === 'late') g3 = e.age < 24 ? rr(-0.005, 0.012) : e.age < 31 ? rr(0.02, 0.06) : g2; else if (a === 'never') g3 = Math.min(g2, (e.cap - e.lv) * 0.3 + rr(-0.012, 0.012)); else if (a === 'fade' && e.age >= 26) g3 = rr(-0.06, -0.01);
    // A shared card fixes the length and the results already fought. Use the existing
    // tournament roll for the remaining bouts, including a zero-bout final day.
    const live = e.liveRecord, n = live?.n || DIV[from].b;
    const left = n - (live ? live.w + live.l : 0);
    const expected = left * (0.5 + g3 * 70 / 15);
    const extra = clamp(Math.round(expected + rr(-2.5, 2.5) * Math.sqrt(left / 15)), 0, left);
    const w = (live?.w || 0) + extra, l = n - w;
    delete e.liveRecord;
    e.rec = [w, l];
    e.bn = (e.bn || 0) + 1;
    if (w > l) e.kk = (e.kk || 0) + 1;
    // Keep the arc's pace, but never promote a losing record or demote a winner.
    const direction = Math.sign(w - l);
    const move = direction * Math.max(direction * g3, 0.004 * Math.abs(w - l));
    const old = e.lv;
    e.lv = clamp(old + move, 0.01, Math.min(0.975, e.cap + 0.03));
    e.tr = e.lv - old;
    e.pk = Math.max(e.pk || 0, e.lv);
    return live?.duel || 0;
  }
  // What this bout means to him: his record so far this tournament, and whether today decides it. A man fighting for his record fights harder.
  function stakeOf(f, e) { const t = c.t, need = Math.floor(t.n / 2) + 1, p = clamp(0.5 + (e.tr || 0) * 3, 0.25, 0.75); let w = 0; for (let i = 0; i < t.i; i++) if (Math.random() < p) w++; const l = t.i - w;
    f.rec = [w, l]; f.arc = arcOf(e); f.pk = e.pk; f.bn = e.bn || 0; f.kk = e.kk || 0; f.deb = e.deb; f.tr = e.tr || 0; f.lvw = e.lv; f.stake = w === need - 1 ? 'kk' : l === need - 1 ? 'mk' : w >= need && l <= 1 && t.i >= need ? 'title' : null;
    if (f.stake) f.hot = 1; return f; }
  function tale(f) { const t = c.t, need = Math.floor(t.n / 2) + 1, out = [], a = f.arc, ag = f.age || 24, bn = f.bn || 0;
    if (a) { const fell = (f.pk || 0) - (f.lvw || 0) > 0.1;
      const moments = c.world?.find(e => e.id === f.wid && e.name === f.name)?.moments;
      const shared = moments?.find(m => m.duel);
      if (shared) out.push('<b>Your last decisive meeting · ' + worldDate(shared) + '</b> ' + worldLine(shared));
      if (moments?.length && moments[0] !== shared) out.push('<b>' + worldDate(moments[0]) + '</b> ' + worldLine(moments[0]));
      if (!moments?.length) out.push('<b>' + { prodigy: 'Prodigy', legend: ag < 25 ? 'Marked for the top' : 'A legend of the sheet', journey: 'Journeyman', yoyo: 'Up and down', late: 'Late bloomer', never: 'Still waiting to make it', fade: 'A fading name' }[a] + '.</b> ' + ({
        prodigy: `${ag} years old and climbing every tournament. Nobody has slowed him down yet, and people are starting to buy tickets to see him.`,
        legend: ag < 25 ? `The coaches talk about him the way they talk about very few. He expects to win, and usually does.` : `${bn > 3 ? bn + ' tournaments, ' + (f.kk || 0) + ' winning records. ' : ''}He has been near the top for years and the whole hall knows his name.`,
        journey: `${bn > 3 ? bn + ' tournaments on the sheet. ' : ''}Never a star, never gone. He knows every way there is to survive a bout, and he will make you earn it.`,
        yoyo: f.tr > 0 ? `Promoted, demoted, promoted again. This is one of his good years, and in a good year he beats anyone.` : `Promoted, demoted, promoted again. He is on the way down this time, which makes him either finished or dangerous.`,
        late: ag < 24 ? `Nobody rates him yet. His stablemaster says to wait.` : `Nobody rated him until his mid-twenties. He is still getting better, and he fights like a man making up for lost years.`,
        never: ag >= 22 ? `${ag} years old and never out of the lower ranks. He knows this may be his last year in the sport.` : `He works as hard as anyone in the hall and it has not shown yet.`,
        fade: fell ? `He was once ranked far above this. The body is going. The pride is not.` : `Past his best, and he knows what the young ones think of him.` }[a]));
      { const my = c.hist.length, yrs = f.deb != null ? ag - f.deb : null; out.push(bn === 0 ? `This is his first tournament as a professional${f.deb >= 21 ? ', straight from the university circuit' : ''}.` : bn > my + 5 ? `He turned professional at ${f.deb}, ${yrs} year${yrs === 1 ? '' : 's'} ago: ${bn} tournaments and ${f.kk || 0} winning records to your ${my} tournament${my === 1 ? '' : 's'}.` : bn + 5 < my ? `He started after you did: ${bn} tournament${bn === 1 ? '' : 's'} to your ${my}. He is ${ag}.` : `You came up at about the same time: ${bn} tournament${bn === 1 ? '' : 's'} to your ${my}.`); }
      if (f.rec && t.i > 0) out.push(f.stake === 'kk' ? `<b>He is ${f.rec[0]}–${f.rec[1]}: one win from his winning record.</b> He will fight this like a final.` : f.stake === 'mk' ? `<b>He is ${f.rec[0]}–${f.rec[1]}: one more loss is a losing record</b> and a drop down the sheet. He has nothing to save himself for.` : f.stake === 'title' ? `<b>He is ${f.rec[0]}–${f.rec[1]} and in the title race.</b> He cannot afford this one.` : `He is ${f.rec[0]}–${f.rec[1]} this tournament.`); }
    const mine = t.w === need - 1 && t.l === need - 1 ? `<b>You are ${t.w}–${t.l}. This bout is your record:</b> win and you go up the sheet, lose and you go down.` : t.w === need - 1 ? `<b>A win today is your winning record</b> (${t.w}–${t.l}). That is promotion ground.` : t.l === need - 1 ? `<b>One more loss is a losing record</b> (${t.w}–${t.l}), and a losing record sends you down the sheet.` : t.w >= need ? `Winning record secured at ${t.w}–${t.l}. Every win from here pushes you higher up the sheet.` : t.l >= need ? `Losing record already (${t.w}–${t.l}). Every win from here softens the drop.` : `You need ${need - t.w} more win${need - t.w > 1 ? 's' : ''} from ${t.n - t.i} bouts for a winning record.`;
    if (f.stake && (t.w === need - 1 || t.l === need - 1)) out.push('Both of you need this one. Somebody leaves the ring with his tournament broken.');
    return `<p class="small">${mine}</p>` + (out.length ? `<p class="small">${out.join(' ')}</p>` : ''); }
  function foeFrom(e) { const off = { pusher: 0, belt: 2, tech: -20, giant: 26 }[e.arche]; return { wid: e.id, study: studied(e.reads), shp: shapeOf(e.arche, e.seed), sek: e.lv >= 0.56, name: e.name, arche: e.arche, mass: Math.round(lerp(96, 160, e.lv) + off + e.mo), skill: clamp(0.04 + 0.9 * e.lv, 0.03, 0.97), str: 0.72 + 0.4 * e.lv + (e.arche === 'tech' ? 0.06 : 0), color: e.color, skin: e.skin, trait: e.trait, pref: e.seed < 0.7 ? 'r' : 'l', age: e.age }; }
  function grant(id) { const A = (S().ach = S().ach || {}); if (A[id] || mute) return; A[id] = Date.now(); (c.newAch = c.newAch || []).push(id); }
  function checkAch() { if (!c || mute) return; const nsk = SK.filter(k => c.sk[k[0]]).length; if (nsk >= 5) grant('tech5'); if (nsk >= SK.length) grant('techall'); if (c.lvl >= 10) grant('lvl10'); if (c.lvl >= 25) grant('lvl25'); if (c.rv[0] >= 10) grant('rival10'); if (c.bv[0] >= 1) grant('prodigy'); if (c.bv[0] >= 3) grant('dethrone'); if (c.hist.length >= 30) grant('iron'); if (Object.keys(S().book || {}).length >= 30) grant('book30'); if ((c.world || []).some(e => e.yw + e.yl >= 10)) grant('nemesis'); }
  const achLine = () => { const n = c.newAch || []; c.newAch = []; return n.map(id => { const a = ACH.find(x => x[0] === id); return a ? `🏅 <b>${a[1]}</b> · ${a[2]}` : ''; }).join('<br>'); };
  // cast for the story panels
  const lkNow = () => api.look ? api.look() : {};
  function castFig(k, mood) {
    if (k === 'you') { const lk = lkNow(), b = bodyShape(); return { you: 1, shp: b, sek: sek(), black: lk.low === 'black' && !sek(), sc: clamp(0.85 + (c.kg - 90) / 420, 0.85, 1.05), mood, label: c.name }; }
    if (k === 'rival') return { skin: c.rival.skin || '#eebf94', belt: c.rival.color, trait: c.rival.trait || 'none', shp: c.rival.shp || { belly: 1, chest: 1.08, leg: 1 }, eyes: 2, brows: 2, sek: c.rank.d >= 5, sc: clamp(0.88 + (c.kg - 90) / 420, 0.86, 1.06), mood, label: c.rival.name };
    if (k === 'boss') return { skin: '#e2b48c', belt: '#26262b', trait: 'none', shp: { belly: 1.08, chest: 1.2, leg: 1.12 }, eyes: 0, brows: 3, blush: 0, sek: true, mood: mood === 'grin' ? 'neutral' : mood, label: c.boss.name };
    if (k === 'master') return { kimono: '#2b3a5c', grey: 1, skin: '#e9c3a0', trait: 'none', shp: { belly: 1.3, chest: 0.95, leg: 0.9 }, eyes: 1, brows: 2, blush: 0, mood, label: stb().boss };
    if (k === 'senior') return { skin: '#f1c8a0', belt: '#26262b', trait: 'none', shp: { belly: 1.2, chest: 1, leg: 1.02 }, eyes: 0, brows: 1, mood, label: capS(stb().senior) };
    if (k === 'junior') return { skin:'#d9a06c', belt:'#273957', trait:'leaf', eyes:3, brows:1, sc:.84, mood, label:'Kohaku' };
    return null;
  }
  function moodOf(line) { return /(hate|mine\b|do not smile|frame it|stay out|fluke|still mine|beginner|stop smiling|furious|idiot|in ink)/i.test(line) ? 'angry' : /(sorry|took you long|better now|proud|good\.|welcome|thank)/i.test(line) ? 'grin' : /(lost|alone|quiet|could never|knees)/i.test(line) ? 'sad' : 'neutral'; }
  function castArt(text, e0, h) {
    const sp = []; String(text).replace(/@(\w+):([^¶]*)/g, (m, k, line) => { if (!sp.find(x => x.k === k) && castFig(k)) sp.push({ k, mood: moodOf(line) }); return m; });
    if (!sp.length) return null; sp.sort((a, b) => (a.k === 'you' ? -1 : 0) - (b.k === 'you' ? -1 : 0)); const two = sp.slice(0, 2);
    const ak = artOf(e0, h), bg = { night: 'night', clinic: 'clinic', gate: 'dojo', shrine: 'shrine', boss: 'dark', duel: 'duel', cup: 'gold', home: 'home', burst: 'gold' }[ak] || 'hall';
    const figs = two.map((x, i) => Object.assign(castFig(x.k, x.mood), { x: two.length === 1 ? 0.5 : i ? 0.72 : 0.28, pose: x.mood === 'angry' ? (x.k === 'rival' && i ? 'fist' : 'cross') : x.mood === 'grin' ? (x.k === 'master' ? 'cross' : 'wave') : x.mood === 'sad' ? 'sad' : x.k === 'boss' || x.k === 'master' ? 'cross' : 'down' }));
    return `<canvas class="cast" width="640" height="300" data-spec="${encodeURIComponent(JSON.stringify({ bg, figs }))}"></canvas>`;
  }
  function boon(k, L) { const s = c.s; if (k === 'all') for (const x in s) s[x] = Math.min(100, s[x] + 1.5); else if (k === 'heal') { fatg(-30); heal(2, L || []); } else if (k === 'study') { const u = SK.filter(k => !c.sk[k[0]] && !requirements(k).length && (c.skp[k[0]] || 0) < k[4]-1); if (u.length) { const k = u.find(k => k[0] === notebook().focus) || u[0]; c.skp[k[0]] = Math.min(k[4]-1,(c.skp[k[0]] || 0)+2); return k[1] + ': study brought you to ' + c.skp[k[0]] + '/' + k[4] + ' marks. Finish it on the clay.'; } s.tec = Math.min(100, s.tec + 4); return 'Your study went into Technique (up to +4).'; } else s[k] = Math.min(100, s[k] + 4); return BOONS[k][1] + '.'; }
  function xp(n, q) { c.xp += n; while (c.xp >= need()) { c.xp -= need(); c.lvl++; if (mute) { boon('all'); continue; } const ks = Object.keys(BOONS).sort(() => Math.random() - 0.5).slice(0, 3); (q || (c.q = c.q || [])).push({ ch: 'lvl', e: 'Level up', h: 'Level ' + c.lvl, t: 'Something has changed in the way you move. The seniors have noticed. Choose what grew.', o: ks.map(k => BOONS[k][0] + ' · ' + BOONS[k][1]), d: ks }); } }
  const epithet = () => { const k = c.kw, tot = k.push + k.belt + k.throw + k.pull + k.trip; if (tot < 6) return null; const top = Object.keys(k).sort((a, b) => k[b] - k[a])[0]; return k[top] / tot >= 0.4 ? top : null; };
  const cast = k => k === 'rival' ? { n: c.rival.name, c: c.rival.color } : k === 'boss' ? { n: c.boss.name, c: '#b23a2e' } : k === 'master' ? { n: stb().boss, c: '#444' } : k === 'senior' ? { n: capS(stb().senior), c: '#6b6b6b' } : k === 'junior' ? { n:'Kohaku', c:'#246850' } : { n: c.name, c: stb().color };
  const artOf = (e0, h) => { const x = (e0 + ' ' + h).toLowerCase(); return /level/.test(x) ? 'burst' : /prodigy|new name/.test(x) ? 'boss' : /clinic|bad news|injur/.test(x) ? 'clinic' : /rival|playoff/.test(x) ? 'duel' : /champion|goal met|envelope/.test(x) ? 'cup' : /night|slump|alone/.test(x) ? 'night' : /shrine|home|letter|mother|new year/.test(x) ? (/(shrine|new year)/.test(x) ? 'shrine' : 'home') : /promotion|ranking|demotion|moving|holding|warning|restored|papers/.test(x) ? 'sheet' : /stable|graduation|senior|recruit|salary|farewell|junior|invitation|spotlight/.test(x) ? 'gate' : 'hall'; };
  const art = (e0, h) => { try { return sceneArt(artOf(e0, h), c ? stb().color : '#f08a24', c ? c.rival.color : '#2f6fb0'); } catch (e) { return ''; } };
  const face = col => `<svg viewBox="-12 -14 24 24" width="20" height="20" style="vertical-align:-5px;margin-right:4px"><circle cx="0" cy="0" r="9" fill="#f3c9a0" stroke="${col}" stroke-width="2.5"/><path d="M-8 -5 q8 -10 16 0 l-3 -6 q-6 -3 -12 5z" fill="#1d1a1f"/><circle cx="-3" cy="1" r="1.2" fill="#1d1a1f"/><circle cx="3" cy="1" r="1.2" fill="#1d1a1f"/></svg>`;
  const fmt = t => String(t).split('¶').map(p => { const m = /^@(\w+):([\s\S]*)$/.exec(p); if (!m) return `<p class="nar">${p}</p>`; const w = cast(m[1]); return `<div class="bub${m[1] === 'you' ? ' me' : ''}"><b style="color:${w.c}">${face(w.c)}${w.n}</b>${m[2]}</div>`; }).join('');
  // story decisions: each returns what happened
  const CHO = {
    rivalPage, rivalInk, rivalSaga,
    junior: juniorChoice,
    dinner: i => {
      if (i === 0) {
        const cost = Math.min(c.coins, 4);
        c.coins -= cost; c.arc.resp += 2;
        return ['The rival','Second helpings', (cost === 4 ? 'You pay the bill. −4 coins.' : 'You empty your purse. He counts out the rest. −' + cost + ' coins.') + '¶@rival:I kept a table free for you here, every month. Just in case.¶Respect +2.'];
      }
      c.appr = Math.min(100,c.appr + 4); fatg(-8);
      return ['The rival','A place at the table','You ask him to cook with you instead. The two of you feed everyone in the dormitory, then sit on overturned buckets and scrape the pot.¶@rival:All this time and you still cut the carrots too thick.¶Fatigue −8. Stablemaster approval +4.'];
    },
    lvl: (i, e) => ['Level ' + c.lvl, BOONS[e.d[i]][0], boon(e.d[i])],
    firstloss: i => i === 0 ? (c.s.pow = Math.min(100, c.s.pow + 3), fatg(15), ['That night', 'Alone with the pole', 'Everyone else is asleep. You hit the pole until your palms split, then you hit it some more.¶@senior:I heard you. Whole street heard you. Go to bed.¶Power +3. Fatigue +15.']) : i === 1 ? (c.bond += 3, c.s.tec = Math.min(100, c.s.tec + 2), ['That night', 'Swallowing it', `@you:Show me what I did wrong.¶@senior:Everything. Sit down. We start with your feet.¶Technique +2. Bond +3.`]) : (fatg(-15), c.arc.resp++, ['That night', 'Tomorrow is another bout', 'You eat four bowls, sleep nine hours, and wake up strangely light. A loss is only a loss.¶Fatigue −15.']),
    visit: i => { c.rival.visit=i===0; return i === 0 ? (c.arc.resp += 2, ['The clinic', 'Mandarins', `You bring a bag of mandarins and stand in the doorway like an idiot.¶@rival:Come to gloat?¶@you:Come to tell you to hurry up. It is boring without you.¶He throws a mandarin at your head. He is nearly smiling.`]) : (c.arc.resp -= 2, xp(20), ['The clinic', 'Nothing', `You send nothing. You train instead, harder, with his face in your head. When he comes back he will find you a long way up the road.¶XP +20.`]); },
    slump: i => i === 0 ? (c.s.bal = Math.min(100, c.s.bal + 3), c.appr = Math.min(100, c.appr + 6), ['The slump', 'Back to basics', '@master:Stomps. Five hundred a day. When you can do them without thinking, come and find me.¶Balance +3. The stablemaster approves.']) : i === 1 ? ['The slump', 'Tear it up', 'You stop trying to win the way you always have.¶' + boon('study')] : (c.fat = 0, c.kg -= 2, c.arc.resp++, ['The slump', 'Home', 'Your mother does not ask about sumo once. On the last morning you walk up to the shrine and stand in the dirt ring for a while.¶Fatigue gone. −2 kg.']),
    hype: i => i === 0 ? (c.coins += 12, c.appr = Math.max(0, c.appr - 8), fatg(8), ['The spotlight', 'Dinner, photographs, dinner', '@master:You are getting a soft look. I have seen that look. It ends in the dirt.¶+12 coins. The stablemaster is not pleased.']) : (c.appr = Math.min(100, c.appr + 8), xp(30), ['The spotlight', 'The door stays shut', 'The reporters wait outside for an hour, then go and bother someone else. Inside, the only sound is feet on clay.¶XP +30. The stablemaster approves.']),
    salary: i => i === 0 ? (c.coins = Math.max(0, c.coins - 8), c.arc.resp++, c.appr = Math.min(100, c.appr + 5), ['First salary', 'An envelope home', 'You put most of it in an envelope with a short letter. A week later a parcel comes back: pickles, socks, and the newspaper clipping of your promotion, already yellow from being handled.']) : i === 1 ? (c.coins = Math.max(0, c.coins - 8), c.bond += 3, c.appr = Math.min(100, c.appr + 8), fatg(-10), ['First salary', 'Meat for the whole stable', '@senior:Look at this one. Sekitori for a month and buying beef like a yokozuna.¶Nobody trains very well the next morning. Nobody minds.']) : ['First salary', 'Saved', 'You count it twice and put it away. There are things you want that cost more than this.'],
    newyear: i => i === 0 ? (c.appr = Math.min(100, c.appr + 6), fatg(-12), c.kg += 1.5, ['New Year', 'Pounding rice cakes', 'The whole stable takes turns with the mallet. You eat eleven. The stablemaster, who has had some sake, tells the story of his own first tournament for the third year running.¶Fatigue −12. +1.5 kg.']) : (c.s.pow = Math.min(100, c.s.pow + 2), c.s.sta = Math.min(100, c.s.sta + 2), fatg(10), c.appr = Math.max(0, c.appr - 3), ['New Year', 'The empty ring', 'Everyone else is at the party. Your breath smokes in the practice room. Somewhere across town, you are fairly sure, someone else is doing exactly the same thing.¶Power +2. Stamina +2.']),
    mother: i => i === 0 ? (xp(30), fatg(-10), ['The top division', 'Third row', 'You find her in the third row and lift one hand, just slightly. She does not wave back. She is crying too hard.¶XP +30.']) : (c.s.bal = Math.min(100, c.s.bal + 2), ['The top division', 'Eyes front', 'You do not look. If you look you will not be able to do this. You look at the clay, and the man across it, and nothing else.¶Balance +2.']),
    joint: i => i === 0 ? (c.arc.resp++, c.s.tec = Math.min(100, c.s.tec + 3), ['Joint practice', 'How did you do that?', `@rival:...Your left foot. You plant it before you move. Everybody can see it except you.¶@you:Thanks.¶@rival:Do not thank me. I want to beat you at your best.¶Technique +3.`]) : (c.s.pow = Math.min(100, c.s.pow + 3), fatg(14), ['Joint practice', 'One more', `You ask for one more round. Then another. By the twentieth the other stables have stopped training to watch.¶@rival:You are an idiot. Again.¶Power +3. Fatigue +14.`]),
    interview: i => i === 0 ? (c.arc.resp++, c.appr = Math.min(100, c.appr + 4), ['On television', 'Praise him', `@you:He made me. Every morning I trained thinking about him.¶The clip runs on the evening news. The next day there is a box of rice crackers at your stable gate with no note.`]) : (c.arc.resp--, xp(25), c.coins += 4, ['On television', 'Call him out', `@you:He is in my way. Next tournament I am moving him.¶The papers love it. Ticket sales for your bout double. ${c.rival.name} cuts the article out and pins it above his bed.¶XP +25. +4 coins.`]),
    tour: i => i === 0 ? (c.coins += 6, c.fans = (c.fans || 0) + 20, fatg(14), xp(15), ['The regional tour', 'Exhibition bouts', 'Twelve towns in sixteen days. You wrestle in school gyms and on a stage at a rice festival, sign everything anyone hands you, and sleep on the bus.¶+6 coins. Fans +20. Fatigue +14.']) : i === 1 ? (c.appr = Math.min(100, c.appr + 5), c.fans = (c.fans || 0) + 12, c.s.tec = Math.min(100, c.s.tec + 1.5), fatg(6), ['The regional tour', 'Children\'s sumo', 'You spend the tour letting children push you out of the ring. One of them, a fierce little girl in pigtails, actually does it. The crowd goes wild.¶Fans +12. Technique +1.5.']) : (fatg(-25), heal(2, []), ['The regional tour', 'You stay behind', 'You ask to sit the tour out and the stablemaster lets you. Three weeks of sleep and stretching.¶Fatigue −25. Injuries heal faster.']),
    surgery: i => i === 0 ? (c.chronic = null, c.sitNext = 1, c.inj = null, ['The knee', 'Surgery', `The surgeon says the word "clean" four times. You will miss the next tournament completely, and every bout counts as a loss. After that the knee should be yours again.`]) : (['The knee', 'Tape it and fight', `You tape it every morning and do not talk about it. Your balance will never quite be what it was while the knee is like this.`]),
    rslump: i => i === 0 ? (c.arc.resp += 2, c.rivalBoost = (c.rivalBoost || 0) + 0.04, ['The rival', 'A word at the bathhouse', `@you:You are dropping your left shoulder before you charge. I could see it from the dressing room.¶@rival:...Why are you telling me?¶@you:Because I want you at your best when I beat you.¶He wins seven of his next eight.`]) : (c.arc.resp--, xp(20), ['The rival', 'Say nothing', `You say nothing. It is not your job to fix him. Still, you watch his bouts more than you would admit.¶XP +20.`]),
    rboss: i => i === 0 ? (c.arc.resp--, c.s.pow = Math.min(100, c.s.pow + 3), fatg(10), ['The rival', 'Train harder', `If he wants to learn from the prodigy, fine. You will learn from the practice pole, at four in the morning, every morning.¶Power +3.`]) : (c.arc.resp++, c.s.tec = Math.min(100, c.s.tec + 3), ['The rival', 'Ask him what he learned', `@rival:You actually want to know?¶@you:Tell me or do not.¶@rival:...He reads your hips, not your hands. Everyone watches hands.¶Technique +3.`]),
    invite: i => i === 0 ? (c.s.tec = Math.min(100, c.s.tec + 4), c.appr = Math.max(0, c.appr - 10), c.arc.boss = 1, ['The invitation', 'His ring', `He throws you eleven times in a row and never once changes expression. On the twelfth you feel, for half a second, how he does it.¶@boss:Again next month. If you are still around.¶Technique +4. Your own stablemaster is furious.`]) : (c.appr = Math.min(100, c.appr + 6), c.s.bal = Math.min(100, c.s.bal + 1), c.arc.boss = -1, ['The invitation', 'No', `@you:I will learn how to beat you somewhere you are not watching.¶@boss:...Fine.¶It is the first time anyone has seen him surprised.`])
  };
  // Kohaku's notebook. The choice itself lives in the ordinary saved queue.
  // Only the answer advances his story, once per completed tournament.
  function juniorChapter(q) {
    if (mute || c.stable === 'own') return;
    const j = c.junior;
    if (!j && c.rank.d < 3 && !c.fl.rjun) return;
    if (j && (j.legacy != null || j.turn >= c.hist.length)) return;
    const page = j ? (j.role == null ? 1 : 2) : 0;
    const ask = (h,t,o) => q.push({ch:'junior', page, e:'Kohaku · The red pencil · '+(page+1)+'/3', h, t, o});
    if (!page) {
      const first = c.fl.rjun ? 'The boy who took over your broom has worn it down to a stump.' :
        'A boy arrives with one bag. They give him the broom you used to carry.';
      return ask('The last footprint',first+' Kohaku sweeps the entire ring except for one print. He kneels beside it with a red pencil.¶@junior:I drew yours first. My heel lands a whole thumb too far back.¶@you:Your legs are shorter than mine.¶@junior:Then whose feet am I supposed to copy?¶Your first afternoon together before each tournament earns extra training.',
        ['Mark out a shorter step · Balance','Give him the pencil and watch his next bout · Technique']);
    }
    if (page===1) {
      const result = j.method ? 'His notebook has seven red arrows. Six tell you which way his opponent stepped. The seventh points off the page.' :
        'Kohaku has been taking short steps. This morning you find a long red stride drawn over your marks.';
      return ask('The seventh bout',result+(j.visits ?
          '¶@junior:Remember when you let me try it my way? I did it again today.' :
          '¶@junior:I kept waiting after lunch. In the end I took the broom out and worked it out myself.')+
        '¶He went wide, caught his man turning and finished 4–3. Now the other recruits want his help. He has an hour before kitchen duty.¶@junior:Where would you spend it?',
        ['Let him lead the drills · Extra Stamina on your first joint afternoon','Send him to the stands · Opening notes before tournament bouts']);
    }
    const where = j.role ? 'Kohaku has filled three books from his perch in the cheap seats. A girl at the next school meet recognises his handwriting.' :
      'You hear a dozen bare feet stop on the same beat. Kohaku hands the broom to the smallest boy and asks him to set the next pace.';
    const personal = j.visits>=2 ? '¶Your name and his are on the cover. “We wrote this together.” He has saved a page for your next stable.' :
      '¶His name is on the cover. There is an empty page at the back for the next boy through the gate.';
    ask('A page for the next boy',where+personal+
      '¶@junior:When you have a place of your own, what do you want me to send you?¶'+
      (j.visits>=2 ? 'Two shared afternoons earned a dedication and 5 extra coins from the first printing. ' : '')+
      'Your answer will follow you into retirement.',
      ['Send the footwork lessons · Balance +2 now, +3 for every new recruit','Send names from the school meets · Technique +2 now, four prospects to choose from']);
  }
  function juniorChoice(i,e) {
    if (mute || c.stable==='own' || (i!==0 && i!==1)) return;
    let j=c.junior;
    const page=j ? (j.role==null ? 1 : 2) : 0;
    if (page!==e.page || (j && (j.legacy!=null || j.turn>=c.hist.length))) return;
    if (!page) {
      c.fl.rjun=1;
      j=c.junior={method:i,visits:0,turn:c.hist.length};
      return ['Kohaku','Two sets of feet', (i ?
        '@junior:You promised you would watch. You never said I had to win.¶He draws the first step of the boy who beats him. Underneath he leaves a space for his reply.' :
        'You put your big toe in the clay and draw a line a thumb behind it. He steps into the mark.¶@junior:Good. Now stand still while I draw yours.')+
        '¶Choose <b>Coach Kohaku</b> in the afternoon. Meet twice before the next two tournaments end to earn a dedication and 5 coins. His story continues either way.'];
    }
    j.turn=c.hist.length;
    if (page===1) {
      j.role=i;
      return ['Kohaku',i?'Seat thirty-one':'First in line',i ?
        'He finds a seat level with the clay. A scrap of paper slips under your door before breakfast.¶@junior:I can see their feet from here.¶His opening notes will appear on tournament bout cards.' :
        'The boys line up by height. You stand at the back.¶@junior:You too. I saw you skip the last lap.¶The first shared afternoon before each tournament also improves Stamina.'];
    }
    j.legacy=i; j.visitsAtPrint=j.visits;
    const stat=i?'tec':'bal';
    c.s[stat]=Math.min(100,c.s[stat]+2);
    if(j.visits>=2)c.coins+=5;
    return ['Kohaku',i?'A fourth ticket':'The first page', (i ?
      'He slips a fourth ticket into a bundle of three.¶@junior:That last boy? He lost. He was the only one who went back to watch the final.' :
      'He has drawn your first lesson on the inside cover. The footprints are different sizes.¶@junior:Let them draw their own.')+
      '¶'+(i?'Technique':'Balance')+' +2'+(j.visits>=2?' · +5 coins':'')+'¶'+juniorGift(j)];
  }
  const juniorGift = j => j.legacy===1 ? 'Kohaku will send four prospects each time your stable scouts.' :
    'Kohaku’s footwork lessons give every new recruit at your stable +3 Balance.';
  const juniorStat = j => j.method ? 'Technique' : 'Balance';
  function juniorStatus() {
    const j=c.junior;
    if(!j)return '';
    const note=j.legacy!=null?(j.visitsAtPrint>=2?'Signed copy':'Finished notebook'):j.role==null?'The last footprint':j.role?'Notes from seat thirty-one':'Leading drills';
    return '<div class="btns"><button data-a="c:junior">Kohaku · The red pencil<small>'+note+' · '+j.visits+' shared afternoons</small></button></div>';
  }
  function juniorJournal() {
    const j=c.junior;
    if(!j || c.q?.length || c.t)return hub();
    const lines=[j.method?'He kept a record of his opponents’ first steps.':'You shortened the stride to fit his legs.'];
    if(j.role!=null)lines.push(j.role?'He watches from seat thirty-one and sends you opening notes.':'He leads the recruits through their morning drills.');
    if(j.legacy!=null)lines.push(juniorGift(j));
    const next=j.legacy!=null ? (j.visitsAtPrint>=2?'He wrote both names on the cover.':'He left room for the next boy.') :
      'His next page arrives after the tournament. Shared afternoons toward a dedication and 5 coins · '+Math.min(j.visits,2)+'/2.';
    show('<div class="manga">'+castArt('@junior:Thank you.¶@you:Good.','Junior','')+
      '<p class="chap">Kohaku · '+lines.length+'/3</p><h2 class="mtitle">The red pencil</h2>'+
      lines.map(line=>'<p class="nar">'+line+'</p>').join('')+'</div><p class="small">'+next+'</p><div class="btns"><button data-a="c:tab:people">Back to the stable</button></div>');
  }
  function juniorCoach(lines) {
    const j=c.junior;
    if(!j || mute){lines.push('You coach the recruits through belt drills.');return;}
    j.visits++;
    if(j.last===c.hist.length){lines.push('Kohaku puts the pencil away. You drill until supper.');return;}
    j.last=c.hist.length;
    const extra=gain(j.method?'tec':'bal',1);
    lines.push('Kohaku '+(j.method?'shows you the first step he drew.':'paces out two sets of footprints.')+
      ' '+juniorStat(j)+' +'+f1(extra)+'.'+(j.role===0?' Stamina +'+f1(gain('sta',1))+'.':''));
  }
  function juniorRead(f) {
    if(c.junior?.role!==1)return '';
    const notes={
      belt:'He starts low about half the time. Guard your belt first.',
      pusher:'About four starts in ten open with a thrust. Stay square.',
      tech:'He steps aside about once in five. Leave room to turn.',
      giant:'About three starts in ten use a forearm charge. Keep your footing.'
    };
    const note=f.study?'He has changed his opening. Watch his first step.':f.stake?'His record is on the line. Watch his first step.':notes[f.arche];
    const hand=f.pref ? ' He favours his '+(f.pref==='l'?'left':'right')+' hand.' : '';
    return note ? '<p class="small"><b>Kohaku’s pencil</b> · '+note+hand+'</p>' : '';
  }
  const capS = t => t.charAt(0).toUpperCase() + t.slice(1);
  function own() { const D = dj(), top = Object.keys(D.master.s).sort((a, b) => D.master.s[b] - D.master.s[a])[0], m = {}; m[top] = 1.3; if (D.fac.ring) for (const k of ['pow', 'tec', 'bal', 'sta']) m[k] = (m[k] || 1) * 1.15; if (D.fac.pot) m.kg = 1.3; return { name: D.name, style: ({ pow: 'pusher', tec: 'belt', bal: 'tech', sta: 'giant' })[top], color: D.color, boss: 'Stablemaster ' + D.master.name, senior: 'the stablemaster', m, start: {}, own: true }; }
  const stb = () => c.stable === 'own' ? own() : STABLES[c.stable];
  const bopt = o => Object.assign({ sk: c.sk, basho: c.bi, div: c.rank.d, n: c.rank.n, kensho: c.t && c.t.opp ? (c.t.opp.kensho || 0) : 0 }, o);
  const sek = () => c.rank.d >= 5;
  const rankName = r => r.d === 0 ? 'Maezumo (unranked)' : r.d === 6 ? (r.n >= 1 ? 'Maegashira ' + r.n : TITLES[r.n][0]) : DIV[r.d].name + ' ' + r.n;
  const lv = r => r.d === 0 ? 0.03 : (r.d === 6 && r.n < 1) ? TITLES[r.n][1] : lerp(DIV[r.d].hi, DIV[r.d].lo, (r.n - 1) / (DIV[r.d].n - 1));
  const genName = () => pick(NAME_A) + pick(NAME_B);
  const pay = () => c.rank.d < 5 ? 1 : c.rank.d === 5 ? 6 : c.rank.n >= 1 ? 10 : c.rank.n >= -1 ? 14 : c.rank.n === -2 ? 20 : 28;
  const bashoTxt = () => { const b = BASHO[c.bi]; return `${b[0]} tournament · ${b[2]} · ${b[1]}`; };

  function genFoe(L) {
    L = clamp(L, 0.02, 0.99);
    if (L > 0.86 && Math.random() < 0.6) { const f = foe(10 + Math.floor(Math.random() * 5)); f.skill = Math.max(f.skill, L - 0.05); return f; }
    const q = Math.random(), ar = q < 0.34 ? 'pusher' : q < 0.68 ? 'belt' : q < 0.86 ? 'tech' : 'giant';
    const off = { pusher: 0, belt: 2, tech: -20, giant: 26 }[ar]; // the top division averages around 160 kg; the bottom is full of teenagers
    return { shp: shapeOf(ar, Math.random()), sek: L >= 0.56, name: genName(), arche: ar, mass: Math.round(lerp(96, 160, L) + off + rr(-8, 8)), skill: clamp(0.04 + 0.9 * L + rr(-0.03, 0.03), 0.03, 0.97), str: 0.72 + 0.4 * L + (ar === 'tech' ? 0.06 : 0), color: pick(FOE_COL), skin: pick(['#f3c9a0', '#eebf94', '#f9dcc0']), trait: pick(TRAITS), pref: Math.random() < 0.7 ? 'r' : 'l' };
  }
  function rivalCfg(practice=false) { const L = clamp(lv(c.rank) + 0.03 + (c.rivalBoost || 0) + clamp((c.rv[0] - c.rv[1]) * 0.008, -0.03, 0.04), 0.04, 0.985), r = c.rival; return { study: practice ? c.rvStudy || null : rivalStudy(), name: r.name, arche: r.arche, shp: r.shp || (r.shp = shapeOf(r.arche, Math.random())), sek: sek(), mass: Math.round(Math.min(156, 84 + ((c.age || 15) - 15) * 13 + rr(-2, 2)) + ({ pusher: 0, belt: 2, tech: -14, giant: 18 })[r.arche]), skill: clamp(0.06 + 0.9 * L, 0.05, 0.97), str: 0.74 + 0.4 * L, color: r.color, skin: '#eebf94', trait: r.trait, pref: 'l', rival: true }; }
  // the body you have built: belly from weight you carry beyond your muscle, chest from power, legs from balance and stamina
  function bodyShape() { const s = c.s, lean = 78 + s.pow * 0.55 + ((c.cm || 175) - 170) * 0.9; return { belly: clamp(0.9 + (c.kg - lean) / 130, 0.86, 1.34), chest: 0.92 + s.pow / 100 * 0.24, leg: 0.9 + (s.bal + s.sta) / 200 * 0.32, tall: clamp(1 + ((c.cm || 175) - 180) * 0.004, 0.94, 1.06), brow: (c.age || 15) >= 19 ? 1 : 0 }; }
  function pcfg() {
    const s = c.s, inj = c.inj, it = c.items || {}, ideal = 95 + s.pow * 0.75, heavy = clamp(1 - Math.max(0, c.kg - ideal) / 180, 0.7, 1);
    const lk = api.look ? api.look() : { color: stb().color, skin: '#f7d3ad', trait: 'mikan', wideK: 1 };
    return { name: c.name, mass: Math.round(c.kg), skill: 1, arche: 'human', color: lk.low === 'black' && !sek() ? '#26262b' : lk.color, skin: lk.skin, trait: lk.trait, wideK: lk.wideK, sek: sek(), shp: bodyShape(), pref: S().pref,
      compB: (it.charm ? 0.2 : 0) + (habitsOn('teppo') ? .15 : 0), str: (it.tape ? 1.03 : 1) * (0.70 + 0.42 * s.pow / 100) * (inj && inj.part === 'shoulder' ? 0.88 : 1), tek: (habitsOn('belt') ? 1.03 : 1) * (it.belt ? 1.03 : 1) * (0.80 + 0.36 * s.tec / 100) * (inj && inj.part === 'back' ? 0.88 : 1),
      bal: (habitsOn('feet') ? 1.025 : 1) * (0.88 + 0.2 * s.bal / 100) * (inj && inj.part === 'knee' ? 0.9 : 1) * (c.chronic === 'knee' ? 0.95 : 1), reg: (habitsOn('push') ? 1.08 : 1) * (0.7 + 0.7 * s.sta / 100) * heavy, stMax: clamp(1 - c.fat * 0.0035, 0.62, 1) };
  }
  function autoBout(e) {
    const p = Object.assign(pcfg(), { arche: 'belt', knownMoves: c.sk || {}, skill: clamp(0.14 + 0.62 * c.s.tec / 100, 0, 0.9) });
    for (let k = 0; k < 3; k++) {
      const g = newGame(p, Object.assign({}, e)); step(g, 0); g.a.st = p.stMax; aiLaunch(g, g.a); aiLaunch(g, g.b); let n = 0;
      while (n++ < 10800) { ai(g, g.a, g.b); ai(g, g.b, g.a); step(g, 1 / 120); g.ev.length = 0; if ((g.a.loseT != null || g.b.loseT != null) && g.endAt == null) g.endAt = g.t + 0.22; if (g.endAt != null && g.t >= g.endAt) { const d = decide(g); if (d.W) return { win: d.W === g.a, kim: d.kim }; break; } }
    }
    return { win: Math.random() < 0.5, kim: 'yorikiri' };
  }

  /* growth and wear */
  function expectedGain(st, base) {
    const m = (stb().m[st] || 1) * (0.85 + 0.3 * c.appr / 100) * (c.inj ? 0.5 : 1) * (c.fat > 75 ? 0.7 : 1);
    return Math.min(100-c.s[st], base * (1 - c.s[st] / 115) * m);
  }
  function gain(st, base) {
    const g = expectedGain(st, base); c.s[st] += g; return g;
  }
  const PART = { knee: 'Knee', shoulder: 'Shoulder', back: 'Lower back' }, HURT = { knee: 'balance', shoulder: 'power', back: 'technique' };
  function hurt(lines, why) {
    if (c.inj) { c.inj.weeks = Math.min(8, c.inj.weeks + 1); lines.push(`Your ${PART[c.inj.part].toLowerCase()} got worse ${why}. ${c.inj.weeks} weeks to heal.`); return; }
    c.inj = { part: pick(['knee', 'shoulder', 'back']), weeks: 2 + Math.floor(Math.random() * 4) }; if (c.inj.part === 'knee' && c.inj.weeks >= 5 && !c.chronic && Math.random() < 0.5) { c.chronic = 'knee'; c.chronicQ = 1; }
    lines.push(`<b>Injury.</b> You hurt your ${PART[c.inj.part].toLowerCase()} ${why}. About ${c.inj.weeks} weeks to heal. Your ${HURT[c.inj.part]} suffers until then.`);
  }
  function heal(n, lines) { if (!c.inj) return; c.inj.weeks -= n; if (c.inj.weeks <= 0) { lines.push(`Your ${PART[c.inj.part].toLowerCase()} has healed.`); c.inj = null; } }
  const fatg = d => { c.fat = clamp(c.fat + d, 0, 100); };
  const f1 = x => (Math.round(x * 10) / 10).toFixed(1);

  /* screens */
  const bar = (n, v) => `<div class="st"><span>${n}</span><i><u style="width:${Math.round(v)}%"></u></i><b>${Math.round(v)}</b></div>`;
  function statBlock() {
    const s = c.s;
    return `<div class="stats">${bar('Power', s.pow)}${bar('Technique', s.tec)}${bar('Balance', s.bal)}${bar('Stamina', s.sta)}</div>
    <div class="chips"><span>${Math.round(c.cm)} cm · ${Math.round(c.kg)} kg</span><span class="${c.fat > 65 ? 'bad' : ''}">Fatigue ${Math.round(c.fat)}</span>${c.inj ? `<span class="bad">${PART[c.inj.part]} · ${c.inj.weeks} wk</span>` : ''}<span>Stablemaster ${Math.round(c.appr)}</span>${sek() ? '' : `<span>Senior bond ${c.bond}</span>`}<span>${c.coins} coins</span><span>Fans ${Math.round(c.fans || 0)}</span><span>vs ${c.rival.name} ${c.rv[0]}–${c.rv[1]}${c.rival.out > 0 ? ' · he is injured' : ''}</span></div>`;
  }
  function story(q, then) { if (mute) { c.q = null; return; } c.q = q; c.then = then; nextStory(); }
  function nextStory() {
    if (!c.q || !c.q.length) { const t = c.then; c.q = null; c.then = null; keep(); return route(t || 'hub'); }
    const e = c.q[0];
    if (e && e.ch) { keep(); api.sfx(e.ch === 'lvl' ? 'fanfare' : 'sting'); return show(`<div class="manga">${castArt(e.t, e.e, e.h) || art(e.e, e.h)}<p class="chap">${e.e}</p><h2 class="mtitle">${e.h}</h2>${fmt(e.t)}</div><div class="btns">${e.o.map((o, i) => `<button data-a="c:ch${i}"${i ? '' : ' class="primary"'}>${o}</button>`).join('')}</div>`); }
    c.q.shift(); keep();
    if (/^(Champion|Promotion|The top|Goal met|Special prize|Gold star|Act )/.test(e[0])) api.sfx('fanfare'); else if (/^(The prodigy|Demotion|Warning)/.test(e[0])) api.sfx('sting');
    show(`<div class="manga">${(/^Act /.test(e[0]) ? '' : castArt(e[2], e[0], e[1])) || art(e[0], e[1])}<p class="chap">${e[0]}</p><h2 class="mtitle">${e[1]}</h2>${fmt(e[2])}</div><div class="btns"><button data-a="c:story" class="primary">Continue</button></div>`);
  }
  function choose(i) { const e = c.q && c.q[0]; if (!e || !e.ch || !e.o[i]) return nextStory(); c.q.shift(); const r = CHO[e.ch](i, e); if (r) c.q.unshift(r); nextStory(); }
  function route(t) { if (t === 'hub') hub(); else if (t === 'tour') tourCard(); else if (t === 'title') api.title(); }

  function intro() {
    draft = { rival: { name: genName(), arche: pick(['pusher', 'belt', 'tech']), color: pick(FOE_COL), trait: pick(TRAITS) } };
    show(`<div class="manga">${shrinePrint(0)}<p class="chap">Prologue · Shrine meet</p><h2 class="mtitle">The biggest kid in eighth grade</h2><p class="lede story">Second biggest, if you ask ${draft.rival.name}. He is the boy from the next town over, and he has beaten you in the final of the shrine meet two years running. He tells everyone about it. Today is the third final, on the dirt ring behind the shrine, and four men in kimono are watching from the gate.</p></div><p class="small">You start at the very bottom, unranked, and climb six divisions to the top rank, yokozuna. So will he.</p><div class="btns"><button data-a="c:prol" class="primary">Fight the final</button><button data-a="c:prolskip">Skip the bout</button><button data-a="title">Back</button></div>`);
  }
  function prologue() {
    if (!draft) return intro(); draft.pend = 1; const r = draft.rival;
    api.bout({ name: 'You', mass: 80, str: 0.8, skill: 1, arche: 'human', color: '#f08a24', skin: '#f7d3ad', trait: 'mikan', pref: S().pref }, { name: r.name, arche: r.arche, mass: 84, skill: 0.14, str: 0.76, color: r.color, skin: '#eebf94', trait: r.trait, pref: 'l', rival: true }, { spar: true, label: 'Shrine meet final' });
  }
  function afterPrologue(win) {
    if (!draft) return intro(); draft.pend = 0; draft.pro = win; const n = draft.rival.name;
    const txt = win === true ? `${n} sits in the dirt with his mouth open. Three years of finals and you finally have one. "Fluke," he says. He does not shake your hand.` : win === false ? `${n} helps you up and holds your hand a moment too long. "Three in a row," he says, loud enough for the whole shrine. "See you next year. Oh wait. There is no next year."` : `The priest calls the final off when the rain comes down, which satisfies nobody, ${n} least of all.`;
    show(`<p class="eyebrow">Shrine meet</p><h2>${win === true ? 'Champion' : win === false ? 'Runner-up, again' : 'Rained off'}</h2><p class="lede story">${txt}</p><p class="lede story">The four men at the gate each run a stable in the city. They talk to both of you, and they say the same thing: finish junior high, then come and live with us.</p><div class="btns"><button data-a="c:pick" class="primary">Hear them out</button></div>`);
  }
  function pickStable() {
    show(`<p class="eyebrow">Choose your stable</p><h2>Where will you live?</h2><div class="btns">${STABLES.map((s, i) => `<button data-a="c:sb${i}"><i class="dot" style="background:${s.color}"></i>${s.name} stable<small>${s.blurb}<br>${s.perk}</small></button>`).join('')}</div>`);
  }
  let draft = null;
  function pickName() {
    const ns = []; while (ns.length < 5) { const n = genName(); if (!ns.includes(n)) ns.push(n); } draft.names = ns;
    show(`<p class="eyebrow">${STABLES[draft.stable].name} stable</p><h2>Your ring name</h2><p class="lede">The stablemaster gives every wrestler a ring name. He offers you a few.</p><div class="btns">${ns.map((n, i) => `<button data-a="c:nm${i}">${n}</button>`).join('')}<button data-a="c:names">Other names</button><button data-a="c:nmB">Build or type your own<small>Mix name parts, roll the dice, or write it yourself</small></button></div>`);
  }
  function fresh(name, stable, st) {
    const w = { v: 2, name, stable, year: 1, bi: 1, wk: 3, rank: { d: 0, n: 0 }, s: { pow: 18, tec: 15, bal: 20, sta: 22 }, kg: 82, fat: 10, inj: null, appr: 50, bond: 0, les: 0, coins: 3, hist: [], fl: { seen: {}, kadoban: false, ozRet: false }, rv: [0, 0], t: null, plan: null, q: null, sk: {}, skp: {}, home: {},
      rival: { name: genName(), arche: pick(['pusher', 'belt', 'tech'].filter(a => a !== st.style)), color: pick(FOE_COL.filter(x => x !== st.color)), trait: pick(TRAITS) } };
    for (const k in st.start) { if (k === 'kg') w.kg += st.start.kg; else w.s[k] += st.start[k]; }
    w.sk[SKST[st.style]] = 1; w.school = 0; w.prz = { op: 0, fs: 0, te: 0 }; w.kin = 0; extras(w); const me = c; c = w; w.world = mkWorld(); c = me; return w;
  }
  function begin(name) {
    const st = STABLES[draft.stable];
    c = fresh(name, draft.stable, st);
    if (draft.rival) { const rs = pick([0, 1, 2, 3].filter(x => x !== draft.stable)); c.rival = Object.assign({}, draft.rival, { stable: rs, arche: STABLES[rs].style }); if (draft.pro != null) c.fl.pro = draft.pro ? 1 : 0; }
    const rv = c.rival, rst = rv.stable != null ? STABLES[rv.stable].name : 'a rival';
    story([
      ['Act I', 'The Bottom Rung', ACTS[0][2]],
      ['Graduation', 'You move in', `You are fifteen, ${Math.round(c.cm)} cm and ${Math.round(c.kg)} kg, and still growing. The day after junior high ends you carry one bag through the gate of ${st.name} stable. ${st.boss} looks you over once. "From today you are ${name}. You belong to the stable now."`],
      ['Stable life', 'The bottom of the ladder', `You are woken before dawn. The lowest ranks do chores first, then train on an empty stomach. Baths and meals go by rank, so you bathe last and eat last. In the afternoon there is cleaning, laundry and your turn on kitchen duty.`],
      ['Stable life', `Your senior, ${st.senior}`, `Every recruit is assigned to an experienced wrestler to learn how things are done. Yours is ${st.senior}. Fetch for him, listen, and he will teach you things the practice ring will not.`],
      ['The rival', rv.name, `${rv.name} took the offer from ${rst} stable, four streets away. He sends a postcard of their front gate. On the back: "${c.fl.pro === 1 ? 'That final does not count. Professional rings only.' : 'Bigger stable. Better food. Try to keep up.'}" The seniors already compare the two of you.`],
      ['Stable life', 'What you know', `Right now you can thrust, push, grab the belt and force a man out. That is all. You arrive already knowing one thing more, the ${st.name} way: <b>${SK.find(k => k[0] === SKST[st.style])[1]}</b>. Everything else is learned in technique lessons, one move at a time.`],
      ['First steps', 'Maezumo', `New recruits wrestle in maezumo, a short tournament held before they have a rank. How you do there sets your first spot at the bottom of Jonokuchi, the lowest division. Your first bout as a professional is already drawn: ${rv.name}. You have two weeks to get ready.`]
    ], 'hub');
  }

  let tab = 'train';
  function youSpec() { return encodeURIComponent(JSON.stringify({ bg: 'hall', figs: [Object.assign(castFig('you', 'neutral'), { label: '', x: 0.5, sc: 1.25 })] })); }
  function schoolCard(msg) {
    const L = SCHOOL[c.school], un = L.un && !c.sk[L.un] ? SK.find(k => k[0] === L.un) : null, done = SCHOOL.slice(0, c.school).map(x => '✓ ' + x.n).join(' · ');
    api.show(`<p class="eyebrow">Stable school · lesson ${c.school + 1} of ${SCHOOL.length}</p><h2>${L.n}</h2>${msg ? `<p class="lede">${msg}</p>` : ''}<p>${L.t}</p><p><b>How:</b> ${L.h}</p>${un ? `<p><b>Pass it to unlock:</b> ${un[1]} <small>(${un[2]})</small></p>` : L.real ? '<p><b>Pass it</b> to leave the school and start your first weeks in the stable.</p>' : ''}${done ? `<p class="small">${done}</p>` : ''}<div class="btns"><button data-a="c:school" class="primary">Step onto the practice ring</button><button data-a="c:schoolskip">Skip the school (moves stay locked)</button><button data-a="title">Title</button></div>`);
  }
  function schoolDone(win, used) {
    const L = SCHOOL[c.school]; c.pend = null; if (!(L.goal === 'win' ? win : used)) { keep(); return schoolCard('Not yet. Have another go: there is no penalty for trying again.'); }
    const un = L.un && !c.sk[L.un] ? SK.find(k => k[0] === L.un) : null; if (un) c.sk[un[0]] = 1; c.school++; keep(); api.sfx('pick');
    if (c.school >= SCHOOL.length) return api.show(`<p class="eyebrow">Stable school</p><h2>You have graduated</h2><p class="lede">You can drive, pull, read a shove, read a throw and set up a finish. The rest of the techniques are taught in the stable's weekly lessons, and the harder ones need the strength or skill to match.</p><div class="btns"><button data-a="c:hub" class="primary">Begin your career</button></div>`);
    schoolCard(`Passed: ${L.n}.${un ? ' Unlocked: ' + un[1] + '.' : ''}`);
  }
  /* second term: the advanced Fight School lessons. Open once the foundation school is over, passed, skipped or never offered. */
  const TERMXP = 20;
  const termOpen = () => !!c && !!api.term && (c.school == null || c.school >= SCHOOL.length);
  const termButton = () => termOpen() && api.term ?`<button data-a="c:term">Second term: combinations<small>${api.term().filter(L => (c.term2 || {})[L.n]).length} of ${api.term().length} passed</small></button>` : '';
  function termCard(msg) {
    const done = c.term2 || {};
    api.show(`<p class="eyebrow">Stable school · second term</p><h2>Combinations</h2>${msg ? `<p class="lede">${msg}</p>` : ''}<p class="small">Five lessons with a practice partner. Every technique is open here. Each is worth ${TERMXP} XP the first time you pass it.</p><div class="btns">${api.term().map((L, i) => `<button data-a="c:term:${i}">${done[L.n] ? '✓ ' : ''}${L.n}</button>`).join('')}<button data-a="c:moves">Back to techniques</button></div>`);
  }
  function termLesson(i, msg) {
    const L = api.term()[i]; if (!L) return termCard();
    api.show(`<p class="eyebrow">Second term · lesson ${i + 1} of ${api.term().length}</p><h2>${L.n}</h2>${msg ? `<p class="lede">${msg}</p>` : ''}<p><b>How:</b> ${L.h}</p><div class="btns"><button data-a="c:termgo:${i}" class="primary">${(c.term2 || {})[L.n] ? 'Practise it again' : 'Step onto the practice ring'}</button><button data-a="c:term">All lessons</button></div>`);
  }
  function termStart(i) {
    const L = api.term()[i]; if (!L) return termCard();
    c.pend = { type: 'term', i }; keep();
    return api.bout(pcfg(), { name: 'Keiko-kun', arche: 'dummy', mass: 130, skill: 0.2, str: 0.8, color: '#8d99ae', skin: '#f3c9a0', pref: 'r' }, bopt({ spar: true, school: 1, drill: '_', sk: null, term: L.n, label: L.n, how: '' }));
  }
  function termDone(used) {
    const i = c.pend.i, L = api.term()[i]; c.pend = null;
    if (!L || !used) { keep(); return termLesson(i, 'Not yet. Have another go: there is no penalty for trying again.'); }
    c.term2 = c.term2 || {}; const first = !c.term2[L.n]; if (first) { c.term2[L.n] = 1; xp(TERMXP); api.sfx('pick'); } keep();
    return termCard(`Passed: ${L.n}.${first ? ` XP +${TERMXP}.` : ''}`);
  }
  // Optional campaign. Each gate is advanced by a real week, tournament or exhibition.
  // The journal holds plain data so interrupted bouts and older careers can reopen it.
  const projects = [
    { name:'The work crew', task:'Train power or stamina', keys:['teppo','push'], stat:'pow',
      intro:'Ask your senior for a crew', cost:'Fatigue +8 · Practice power or stamina twice',
      text:'@senior:My uncle has a truck. I owe him two Saturdays. Now you do too.¶You learn to pack the clay by hitting it with a flat block on a long handle. Your arms keep swinging in your sleep.',
      result:'Your senior sends a photo of twenty men in muddy boots. Nobody is smiling. Then a second photo arrives. Somebody has dropped a boot in the wet clay.' },
    { name:'The borrowed ring', task:'Practice belt drills or spar', keys:['belt','spar','degeiko'], stat:'tec',
      intro:'Ask your rival for practice space', cost:'Rival respect +1 · He studies your grips · Two belt or sparring mornings',
      text:'@rival:My stable has a back room. We can fit the kids in there until the clay dries.¶@you:What do you want for it?¶@rival:Two mornings watching what you do with that left hand.',
      result:'The school team sends a picture from the borrowed ring. Behind them your rival is on his hands and knees, tying the smallest boy’s shoelaces.' },
    { name:'The chalk line', task:'Practice footwork or stretch', keys:['feet','light'], stat:'bal',
      intro:'Rent the school gym', cost:'2 coins · Practice footwork or stretch twice',
      text:'Somebody has to pay for the lights. You empty your pockets. The teacher draws a circle on the gym floor and sends you a list of drills the kids can do in socks.',
      result:'A note from the gym teacher. “We ran out of chalk. The children can trace the circle with their feet now, so we don’t need any more.”' }
  ];
  const legacies = [
    {name:'Open Sundays', effect:'Sparring and rival visits cost 4 less fatigue.', end:'The gate sticks. You plane off a strip at the bottom so even a small hand can push it open. Before sunrise on Sunday there is a line down the steps.'},
    {name:'The travelling cup', effect:'Earn 3 coins for each future winning tournament.', end:'The two schools take turns hosting the cup. The first winner insists on carrying it home on the bus, all twelve stops, in his lap.'}
  ];
  const legacy = () => c.stable === 'own' ? dj().legacy : c.shrine && c.shrine.legacy;
  const shrineReady = () => c.shrine && c.shrine.stage === 'build' && c.shrine.work >= 2;
  function shrineObjective() {
    const s = c.shrine;
    if (!s) return 'A letter from home · Start the story';
    if (s.stage === 'build') return shrineReady() ? 'The clay is dry · Choose a promise' : projects[s.route].task + ' · ' + s.work + '/2';
    if (s.stage === 'promise') return s.promise === 0 ? 'Win a majority this tournament' : 'Take an inside grip in two manual bouts · ' + s.inside + '/2';
    if (s.stage === 'duel') return c.rival.out > 0 ? 'Waiting for ' + c.rival.name + ' to recover' : 'Exhibition · First to two · ' + s.w + '–' + s.l;
    if (s.stage === 'gift') return 'The last envelope · Choose a legacy';
    return legacies[s.legacy].name + ' · Read the ending';
  }
  function shrineWeek(m, lines) {
    const s = c.shrine;
    if (!s || s.stage !== 'build' || shrineReady() || !projects[s.route].keys.includes(m)) return;
    s.work++;
    if (shrineReady()) {
      const stat = projects[s.route].stat, delta = Math.min(2, 100 - c.s[stat]);
      c.s[stat] += delta;
      if (delta) lines.push(projects[s.route].name + ' · ' + STN[stat] + ' +' + f1(delta) + '.');
    }
    lines.push('<b>The Fourth Final</b> · ' + shrineObjective());
  }
  function shrineTournament(t, q) {
    const s = c.shrine;
    if (legacy() === 1 && t.w > t.l) {
      c.coins += 3;
      const result = q.find(e => Array.isArray(e) && (e[0] === t.w + '–' + t.l || e[0] === 'Chapter 1'));
      if (result) result[2] += '¶The travelling cup · The supporters send your share of the gate. +3 coins.';
    }
    if (!s || s.stage !== 'promise') return;
    s.kept = s.promise === 0 ? t.w > t.l : s.inside >= 2;
    s.record = t.w + '–' + t.l;
    s.stage = 'duel';
    if (s.kept) { c.fans = (c.fans || 0) + 12; fatg(-10); }
    q.push(['The Fourth Final', s.kept ? 'A full bus' : 'Two bicycles',
      (s.kept ? 'The school fills a bus for your exhibition. For once the whole stable takes your chores. Fans +12. Fatigue −10.' : 'You fell short. The two captains decide to come anyway. They have borrowed bicycles and a hand pump.') +
      '¶@rival:They’re asking for a fourth final. Best of three. You coming?¶Open <b>The Fourth Final</b> at the stable when you are ready.']);
  }
  function shrinePage() {
    const s = c.shrine, rn = c.rival.name, route = s && projects[s.route];
    const btn = (key, title, note, enabled = true) => `<button ${enabled ? 'data-a="c:shrine:' + key + '"' : 'disabled'}>${title}<small>${note}</small></button>`;
    const panel = (stage, title, body, choices = '', footer = '') => show(`<div class="manga">${shrinePrint(stage)}
      <p class="chap">The Fourth Final · ${stage} / 5</p><h2 class="mtitle">${title}</h2>${fmt(body)}</div>
      ${footer}<div class="btns">${choices}<button data-a="c:hub"${choices ? '' : ' class="primary"'}>Back to the stable</button></div>`);
    if (!s) return panel(1, 'After the flood',
      'A photograph falls out of your mother’s letter. The shrine ring is under water. Only a half circle of rice straw shows.¶@rival:' +
      (c.fl.pro === 1 ? 'Remember where you finally beat me?' : c.fl.pro === 0 ? 'Remember where I made it three in a row?' : 'Remember the final the rain took from us?') +
      ' The school team has nowhere to train.¶He has already ordered the clay. You have to keep the team together while it dries.',
      projects.map((r,i) => btn('route'+i, r.intro, r.cost + ' · ' + STN[r.stat] + ' +2 on completion', i !== 2 || c.coins >= 2)).join(''),
      `<p class="small">${c.coins} coins · Fatigue ${Math.round(c.fat)} · Choices are saved</p>`);
    if (s.stage === 'build') {
      if (!shrineReady()) return panel(2, route.name, route.text,
        c.wk <= 4 ? '<button data-a="c:plan" class="primary">Plan this week</button>' : '',
        `<p class="lede"><b>${shrineObjective()}</b><br>Complete two mornings at your stable. There is no deadline.</p>`);
      return panel(3, 'A promise in ink', route.result + '¶Two captains are collecting fares to see you and ' + rn + ' wrestle an exhibition. They want a promise for the next tournament. What will they put on the poster?',
        btn('promise0','“I’ll win more than I lose.”','Finish with a winning record. Auto bouts count.') +
        btn('promise1','“Watch my inside hand.”','Take an inside grip in two different manual tournament bouts. Losses count.'),
        '<p class="small">Keep your word for 12 fans and 10 less fatigue. The exhibition goes ahead either way.</p>');
    }
    if (s.stage === 'promise') return panel(3, 'The poster', '@you:' + (s.promise === 0 ? 'I’ll win more than I lose.' : 'Watch my inside hand.') +
      '¶The printer spells your name wrong. Someone has corrected every copy with a brush. You recognise the handwriting.¶<b>' + shrineObjective() + '.</b> Finish the next tournament to unlock the exhibition.');
    if (s.stage === 'duel') {
      const study = s.study || c.rvStudy;
      return panel(4, 'The return match',
        !s.w && !s.l ? 'The school team files into the tournament hall for a private exhibition. ' + (s.kept ? 'They take up a whole section.' : 'Two boys in bicycle helmets sit in the front row.') + '¶@rival:We never agreed which of us was better. First to two?' :
        (s.lastWin ? '@rival:Try that again. Go on.' : '@rival:You used to rush me when you were down a bout. You still do.') + '¶' + s.last,
        c.rival.out > 0 ? '' : `<button class="primary" data-a="c:shrine:duel">Fight ${rn} · ${s.w}–${s.l}</button>`,
        `<p class="small">${c.rival.out > 0 ? shrineObjective() : 'Best of three · No change to your rank or official record.'}</p>
        ${study ? `<p class="lede">He has studied your ${STUDY[study]}. ${study === 'grab' ? 'Try thrusts before reaching for the belt.' : 'Change your finish.'}</p>` : ''}`);
    }
    const won = s.w === 2;
    const verdict = `${won ? c.name : rn} wins the exhibition. Your score · ${s.w}–${s.l}. ${s.last}`;
    if (s.stage === 'gift') return panel(5, 'The last envelope', verdict + (won ? ' Fans +8.¶@rival:Fine. That one counts.' : '¶@rival:I wrote it down in ink this time.') +
      '¶Back home, a collection envelope waits on the new ring. The captains hand you two estimates. There is enough for one.',
      legacies.map((l,i) => btn('gift'+i,l.name,l.effect)).join(''), '<p class="small">Your choice also benefits future pupils at your own stable.</p>');
    const l = legacies[s.legacy];
    return panel(5, l.name, l.end + '¶@rival:' + (s.legacy ? 'Fifth final? I know a bus route.' : 'Leave it unlocked. I’ll take the early class.') +
      '¶<b>' + l.effect + '</b>', '', `<div class="book one"><div class="got"><b>${route.name} · ${s.record}</b><span>${s.kept ? 'Promise kept' : 'Promise missed'} · ${verdict}</span></div></div>`);
  }
  function shrineAct(action) {
    if (c.stable === 'own' || c.t || (c.q && c.q.length) || (c.school != null && c.school < SCHOOL.length)) return hub();
    const s = c.shrine, i = Number(action.slice(-1));
    if (!s && /^route[012]$/.test(action) && (i !== 2 || c.coins >= 2)) {
      c.shrine = {stage:'build', route:i, work:0, inside:0, w:0, l:0};
      if (i === 0) fatg(8);
      if (i === 1) { c.arc.resp++; c.shrine.study = 'grab'; }
      if (i === 2) c.coins -= 2;
    } else if (shrineReady() && /^promise[01]$/.test(action)) {
      s.stage = 'promise'; s.promise = i;
    } else if (s && s.stage === 'duel' && action === 'duel' && !(c.rival.out > 0)) {
      const f = rivalCfg(true);
      f.study = s.study || f.study;
      c.pend = { type:'shrine' }; keep();
      return api.bout(pcfg(), f, bopt({ label:'Fourth Final · ' + s.w + '–' + s.l }));
    } else if (s && s.stage === 'gift' && /^gift[01]$/.test(action)) {
      s.stage = 'done'; s.legacy = i; api.sfx('fanfare');
    } else return shrinePage();
    keep(); shrinePage();
  }
  function shrineResult(win, kim) {
    const s = c.shrine;
    c.pend = null;
    if (!s || s.stage !== 'duel') return hub();
    if (win) {
      s.w++;
      const tag=studyTag(kim);
      if (tag) s.study=tag;
    } else s.l++;
    s.lastWin = !!win;
    s.last = kim && KIM[kim] ? (win ? 'You won by ' : 'You lost by ') + kim + '.' : (win ? 'You won the bout.' : 'You lost the bout.');
    if (s.w === 2 || s.l === 2) {
      s.stage = 'gift';
      if (s.w === 2) c.fans = (c.fans || 0) + 8;
    }
    keep(); shrinePage();
  }
  // The Gatepost is a voluntary three-tournament story. Only the player's
  // commitments and the finished issues are saved, never markup or callbacks.
  function careerScene(bg,figs,height=248,month=c.bi){
    const season=['winter','spring','spring','summer','autumn','autumn'][month];
    const spec=encodeURIComponent(JSON.stringify({bg,figs,season,accent:stb().color}));
    return `<canvas class="cast" width="640" height="${height}" data-spec="${spec}"></canvas>`;
  }
  const beats=[
    [
      {title:'The first sound in the street',task:'Teppo pole or footwork',keys:['teppo','feet'],bg:'dojo',with:'you',
       reply:'Send a rubbing of the worn practice floor',reward:'Balance +1',stat:'bal',
       copy:'The bakery opens at five. The stable beats it by forty minutes. Look closely at this print and you can see where a hundred pairs of heels have worn the boards smooth.'},
      {title:'Who ties the knot?',task:'Belt drills or a technique lesson',keys:['belt','lesson'],bg:'lamplight',with:'senior',
       reply:'Ask your senior to show you the folds',reward:'Technique +1',stat:'tec',
       copy:'There are six little arrows in the margin of the diagram. The last points to a second pair of hands. Even the strongest wrestler needs help getting dressed.'}
    ],[
      {title:'Two names on the same towel',task:'Spar or visit your rival’s stable',keys:['spar','degeiko'],bg:'duel',with:'rival',
       reply:'Ask for another photo after practice',reward:'Rival respect +1',
       copy:'They stood a whole arm’s length apart until the photographer asked them to hold up their old school towel. Then each grabbed the wrong end.'},
      {title:'The empty ring',task:'Light stretching or an afternoon of rest',keys:['light'],rest:true,bg:'night',with:'you',
       reply:'Keep the photo private. Write about a day off',reward:'Fatigue −8',
       copy:'On a rest day the ring is swept just as carefully. Someone still turns up early to open the windows. We promised to leave his name out.'}
    ],[
      {title:'Save a seat at the back',task:'Pushing rounds or Teppo pole',keys:['push','teppo'],bg:'hall',with:'master',
       reply:'Run a paid column for the market stalls',reward:'Earn 2 coins each tournament',
       copy:'The fishmonger paid for the ink. The florist paid for the paper. Their names should have filled the back page. Both asked us to print the fixture list instead.'},
      {title:'A ring drawn in chalk',task:'Belt drills or footwork',keys:['belt','feet'],bg:'shrine',with:'senior',
       reply:'Give the back page to the school club',reward:'Belt drills and footwork cost 3 less fatigue',
       copy:'The children needed a circle, a piece of chalk and the whole lunch break. By the bell, half the playground knew how to bow.'}
    ]
  ];
  const issueCount=()=>c.paper?.issues.length||0;
  const paperRequest=()=>c.paper?.request;
  const paperBeat=()=>beats[issueCount()]?.[paperRequest()?.pick];
  const canPrint=()=>!!c.paper?.issues[2]?.met;
  const paperHeading=()=>['A stamp from home','The picture he kept','The last blank page','Bound in blue'][issueCount()];
  function paperNote(){
    const beat=paperBeat();
    if(beat)return paperRequest().met?'Story filed · Read it after the tournament':c.wk>4?'The train has left · Fumi will write this issue':beat.task+' before the tournament';
    if(issueCount()===3)return canPrint()?beats[2][c.paper.issues[2].pick].reward:'Three issues · Read the closing letter';
    return c.wk>4?'The next letter arrives after the tournament':'A letter from Fumi · Choose a story';
  }
  function paperLink(){
    return `<button class="post-link" data-a="c:paper"><span class="post-seal" aria-hidden="true">〒</span><span><b>${paperHeading()}</b><small>${paperNote()}</small></span></button>`;
  }
  function paperWeek(m,a,L){
    const r=paperRequest(), beat=paperBeat();
    if(mute||!r||!beat||r.met||c.t)return;
    if(!beat.keys.includes(m)&&!(beat.rest&&a==='rest'))return;
    r.met=true;
    L.push(`<b>The Gatepost</b> · Your envelope is on the evening train. “${beat.title}” will run after the tournament.`);
  }
  function paperEdition(h,q){
    if(mute)return;
    if(canPrint()){
      if(c.paper.issues[2].pick===0)c.coins+=2;
      return;
    }
    const r=paperRequest(), b=paperBeat(), i=issueCount();
    if(!r||!b)return;
    c.paper.issues.push({pick:r.pick,met:r.met,y:h.y,b:h.b,w:h.w,l:h.l,d:h.d});
    delete c.paper.request;
    if(r.met){
      if(b.stat)c.s[b.stat]=Math.min(100,c.s[b.stat]+1);
      else if(i===1){if(r.pick===0)c.arc.resp=(c.arc.resp||0)+1;else fatg(-8);}
      else if(!r.pick)c.coins+=2;
    }
    const ending=r.met?b.copy:'The train left without your envelope. Fumi filled the gap with the score and a hand-drawn map from the station to your stable.';
    q.push(['The Gatepost · No. '+(i+1),r.met?b.title:'Stop the press',ending+'¶'+
      (r.met?'<b>'+b.reward+'.</b> ':'')+(i===2?'A parcel is waiting for you in the record book.':'Fumi’s reply is waiting at the stable.')]);
  }
  function paperPage(view){
    if(c.t||c.q?.length)return hub();
    const count=issueCount(), previous=c.paper?.issues[count-1];
    const archive=c.paper?.issues.map((it,i)=>`<button data-a="c:paper:read:${i}"${view===i?' aria-current="page"':''}>No. ${i+1} · ${BASHO[it.b][1]}</button>`).join('')||'';
    const item=c.paper?.issues[view];
    const back='<button data-a="c:hub">Back to the stable</button>';
    const mast=`<header class="paper-mast"><span>Hometown sports</span><b>The Gatepost</b><span>${item?'No. '+(view+1):'Letters'}</span></header>`;
    if(item){
      const b=beats[view][item.pick], other=castFig(b.with,'grin');
      const figs=[castFig('you',item.w>=item.l?'grin':'neutral')];
      if(item.met&&b.with!=='you')figs.push(other);
      return show(`<article class="edition">${mast}<p class="dateline">${BASHO[item.b][2]} · ${BASHO[item.b][1]}, Year ${item.y}</p>
        <h2>${item.met?b.title:'From the station to the stable'}</h2>
        ${careerScene(item.met?b.bg:'night',figs,264,item.b)}
        <b class="byline">${c.name} · ${DIV[item.d].name} · ${item.w}–${item.l}</b>
        <p>${item.met?b.copy:'Turn at the florist. Walk past the shuttered bathhouse. At the smell of broth, look up. That wooden sign is the place our correspondent now calls home.'}</p>
        <p class="paper-tail">${item.met?b.reward:'Late dispatch · Fumi wrote this issue'}</p></article>
        <nav class="editions">${archive}</nav><div class="btns"><button data-a="c:paper">Fumi’s letters</button>${back}</div>`);
    }
    const complete=count===3, filed=paperRequest()?.met;
    let letter;
    if(!count){
      letter=`On Saturdays your old classmate Fumi runs her dad’s print shop. She sends you a blank front page.¶“I have three issues to save the press, ${c.name}. What do you do before the rest of us get up?”`;
    }else if(count===1){
      const first=!previous.met?'Your map got two readers lost. They came back to complain and bought a second copy.':previous.pick===0?'The baker pinned your rubbing up beside the clock. He opens ten minutes earlier now.':'I had to print your knot diagram twice. The school club cut the first one up to practise on.';
      letter=`“${first}”¶Out falls a picture of you and ${c.rival.name} after the shrine meet, both of you crying. On the back, in his handwriting, “Please don’t run this one.”`;
    }else if(count===2){
      letter=`${previous.met?(previous.pick?'Your rival phones to thank you for keeping the photograph out of the paper.':'Your rival wants six prints of the new photograph. He insists five are for his mother.'):'Fumi returned the old photo in a fresh envelope.'}¶“One issue left. The market can pay for the back page. The school club wants it too, but all they can offer is a dozen pairs of legs to deliver the paper.”`;
    }else{
      const kept=c.paper.issues.filter(it=>it.met).length;
      letter=`Fumi has sewn three issues together with blue thread. ${kept===3?'The covers are crooked. Inside, every column carries your name.':kept?'She has added the date of every late train in red pencil.':'There’s a map on every page. Fumi calls it her first atlas.'}¶${!canPrint()&&kept===2?'“Dad put the press up for sale. By lunch, the subscribers from the first two issues had bought it back for us. We owe them a fourth issue.”':!canPrint()?'“Dad sold the press on Monday. I’ve taken the Saturday job at the city paper. You still owe me a story.”':previous.pick?'“We ran out of papers three streets from school. Dad ordered another drum of ink. On Saturdays the children help sweep your practice ring.”':'“The fishmonger bought a year of adverts. Dad took the sale sign down. Your first fee is tucked inside.”'}`;
    }
    const beat=paperBeat();
    const buttons=complete?'':beat?`<button class="primary" data-a="c:${c.wk>4||filed?'hub':'plan'}">${filed||c.wk>4?'Back to the stable':'Plan this week'}</button>`:
      c.wk>4?'<p class="small">Choose your assignment once the tournament ends.</p>':beats[count].map((b,i)=>`<button data-a="c:paper:pick:${count}:${i}">${b.reply}<small>${b.task} · ${b.reward}</small></button>`).join('');
    show(`<article class="edition letter">${mast}<p class="dateline">${complete?'The collected edition':'Letter '+(count+1)+' of 3 · '+BASHO[c.bi][1]}</p>
      <h2>${paperHeading()}</h2>${careerScene(count===1?'night':'lamplight',[{...castFig('you','neutral'),label:''}],208)}
      ${letter.split('¶').map(p=>'<p>'+p+'</p>').join('')}
      ${complete||beat?`<p class="paper-tail">${paperNote()}</p>`:'<p class="paper-tail">Do the task before the tournament to earn the reward. Miss it and Fumi fills in.</p>'}</article>
      <div class="btns press-choices">${buttons}</div><nav class="editions">${archive}</nav>
      ${beat&&(filed||c.wk>4)?'':'<div class="btns">'+back+'</div>'}`);
  }
  function paperAct(a){
    if(c.t||c.q?.length)return hub();
    const [,kind,num,pick]=a.split(':');
    if(kind==='pick'&&!paperRequest()&&c.wk<=4&&String(issueCount())===num&&issueCount()<3&&/^[01]$/.test(pick)){
      c.paper ||= {issues:[]};
      c.paper.request={pick:+pick,met:false};
      keep();
    }
    return paperPage(kind==='read'&&/^[012]$/.test(num)?+num:-1);
  }
  // One continuous courtyard. The landmarks and their HTML buttons share
  // the same 720 by 655 map so the targets scale with the illustration.
  function groundsArt() {
    const winter=c.bi===0, dusk=c.wk>=4, fall=c.bi>=4;
    const leaf=winter?'#a3c9c0':fall?'#d96835':c.bi<3?'#eaa3a6':'#53946d';
    const sun=dusk?'#ffb45e':'#ffefac', sky=dusk?'#796388':'#70b4bc';
    const roof=winter?'#819caa':'#344d61', lamp=dusk?'#ffbb58':'#f7deb2';
    const rows=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
       <ellipse rx="33" ry="10" fill="#354434" opacity=".25"/>
       <path d="M-6 2Q0-24-16-44L-6-40L-1-56L4-33L20-44L6-23L7 2Z" fill="#693e2b"/>
       <g fill="${leaf}"><ellipse cy="-54" rx="32" ry="23"/><ellipse cx="-25" cy="-39" rx="22" ry="17"/><ellipse cx="24" cy="-41" rx="24" ry="15"/></g>
       <path d="M-46-34Q-38-21-11-28Q8-20 46-39Q40-14-1-22Q-43-13-46-34" fill="#163c37" opacity=".53"/>
       <path d="M-24-60q20-24 42-6M-40-43q6-7 16-6M20-47q9-7 17 0" fill="none" stroke="${winter?'white':'#fff4b2'}" opacity=".56" stroke-width="6" stroke-linecap="round"/>
    </g>`;
    const house=(x,y,i)=>`<g transform="translate(${x},${y})">
      <ellipse cy="5" rx="98" ry="21" fill="#544327" opacity=".25"/>
      <path d="M-81 0h162l14 9H-95Z" fill="#955535" stroke="#5d3b32" stroke-width="3"/>
      <rect x="-79" y="-64" width="158" height="65" fill="#6f382d"/>
      ${rows(5,j=>`<g transform="translate(${j*30-72} -50)"><rect width="24" height="43" fill="${lamp}"/><path d="M12 0v43M0 11h24M0 23h24M0 35h24" stroke="#8c5133" stroke-width="2"/></g>`)}
      <path d="M-80-59H80V-40H-80Z" fill="#1d1722" opacity=".32"/>
      <path d="M-104-58Q-60-65-56-93H56Q63-64 104-58Q0-43-104-58Z" fill="${i===5?'#a8412e':roof}" stroke="#202f3d" stroke-width="5"/>
      ${rows(15,j=>`<path d="M${(j-7)*7.9} -91L${(j-7)*12} -57" stroke="#bac8bf" opacity=".35" stroke-width="3"/>`)}
      <path d="M-104-60Q0-46 104-60M-65-95Q0-91 65-95" fill="none" stroke="${winter?'#eef7e9':'#162c40'}" stroke-width="6"/>
      <rect x="-30" y="-62" width="60" height="20" fill="#172c3c" stroke="#e5ae62" stroke-width="2"/>
      <text x="0" y="-47" text-anchor="middle" font-family="serif" font-size="15" font-weight="bold" fill="#ffdb92">${['稽古','親方','台所','部屋','庭','神社','湯','店','記録'][i]}</text>
      ${[-1,1].map(d=>`<g transform="translate(${d*76} -31)"><path d="M0 -22V17" stroke="#362637" stroke-width="6"/><rect x="-10" y="-13" width="20" height="26" rx="8" fill="#da452a" stroke="#732a20" stroke-width="2"/><path d="M-6-7h12M-6 6H6" stroke="#ffd48d" stroke-width="3"/></g>`).join('')}
      ${i===5?'<path d="M-46 0v-72M46 0v-72M-64-55H64M-72-74Q0-65 72-74" stroke="#bb3624" stroke-width="11" fill="none"/><path d="M-76-79Q0-70 76-79" stroke="#302635" stroke-width="6" fill="none"/>':''}
      ${i===2||i===6?'<g class="steam" stroke="#fffceb" opacity=".72" stroke-width="7" stroke-linecap="round"><path d="M28-101q12-8 0-14t0-14M45-100q11-8 0-15" fill="none"/></g>':''}
      ${i===7?`<path d="M-86-44H86v20H-86Z" fill="#285971"/>${rows(7,j=>`<path d="M${j*24-72}-44v19" stroke="#e1c68f" stroke-width="8"/>`)}`:''}
    </g>`;
    return `<svg class="grounds" viewBox="0 0 720 655" aria-hidden="true">
      <defs><linearGradient id="dawn" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="#ffe4a6"/></linearGradient>
      <linearGradient id="yard" x2=".3" y2="1"><stop stop-color="#77936b"/><stop offset="1" stop-color="${winter?'#c0d9d9':'#99ad6a'}"/></linearGradient></defs>
      <path fill="url(#dawn)" d="M0 0H720V186H0Z"/><circle cx="514" cy="63" r="43" fill="${sun}"/>
      <path d="M90 147L231 79L329 8L375 6L466 79L605 146Z" fill="#678194"/>
      <path d="M246 70L329 8L375 6L460 74L388 43L401 65L348 35L311 64L320 41Z" fill="#fff1cf"/>
      <path d="M0 59Q94 57 193 97T407 103T720 60V239H0Z" fill="#456862"/>
      ${rows(26,i=>`<path d="M${i*30-17} 149l22 -${47+(i%4)*11} 25 85" fill="#254c4b"/>`)}
      <rect y="134" width="720" height="521" fill="url(#yard)"/>
      <path d="M121 150V565M357 145V650M596 150V566M90 202H646M30 390H683M72 555H650" stroke="#deb578" stroke-width="55" stroke-linecap="round" fill="none"/>
      ${rows(24,i=>`<ellipse cx="${[119,360,598][i%3]+(i%2?9:-9)}" cy="${164+Math.floor(i/3)*61}" rx="19" ry="8" fill="#f6d593" opacity=".58"/>`)}
      ${rows(82,i=>`<path d="M${(i*151)%722} ${(i*97)%466+138}l7 6 9-10" stroke="#3e583c" opacity=".27" stroke-width="3" fill="none"/>`)}
      ${[0,1,2].map(j=>[0,1,2,3].map(n=>tree(n*238+3,176+j*185,.96)).join('')+[0,1,2].map(n=>{
        if(n!==1||j!==1)return house(122+238*n,200+j*185,j*3+n);
        return '<g transform="translate(360 344)"><ellipse rx="109" ry="62" fill="#91714c"/><ellipse cy="-9" rx="110" ry="61" fill="#edc17a"/><ellipse cy="-9" rx="87" ry="49" fill="none" stroke="#fff3bf" stroke-width="9" stroke-dasharray="21 3"/><path d="M-17-24V6M17-24V6" stroke="#fff9e5" stroke-width="7"/></g>';
      }).join('')).join('')}
      ${[0,1,2,3].map(n=>tree(2+238*n,632,1.18)).join('')}
    </svg>`;
  }
  const places=[
    ['Training hall','dojo','plan','Morning practice'],['Office','home','style','Your wrestling style'],
    ['Kitchen','lamplight','home','Home and savings'],['Dormitory','night','look','Change clothes'],
    ['Courtyard','dojo','rivals','Meet your rivals'],['Shrine','shrine','shrine','The Fourth Final'],
    ['Bathhouse','clinic','gear','Browse gear'],['Market','home','paper','The Gatepost'],
    ['Archive','gold','troph','Trophy room']
  ];
  // Each story starts at its own door, then follows its characters around
  // the grounds. Chapter 2 remembers the opening decision. The ending
  // remembers both the middle and the final choice.
  const visits=[
    ['The chalk circle','senior',[0,4,0],
      ['A new boy keeps stepping over the chalk. “I can do a hundred stomps. Why can’t I stop?”','Make a smaller ring','bal','Watch his feet in silence','bond'],
      ['He can stop inside a rice sack now. But he never ventures past its edge.','You spot it on the fifth try. His back heel rises before he moves.','Lend him your sandals','bond','Take turns driving','sta'],
      ['He returns the sandals with the heel worn flat.','He pushes you clear out of the little ring.','Ask him to teach the next intake','appr','Challenge him to a rematch','pow'],
      ['On your way to breakfast you hear him counting out the steps for three younger boys.','You spend the whole morning trying to get him across a chalk line.']],
    ['The unposted letter','master',[1,3,7],
      ['The stablemaster holds a letter to your family up to the light. “You left out the hard parts.”','Write about a loss','bond','Send your first pay home','gift'],
      ['A reply comes on the back of an old school worksheet. Someone has drawn you getting up again.','Your money comes straight back in a parcel of thick wool socks.','Write back tonight','rest','Ask everyone to sign','appr'],
      ['The postman says your family waits for him outside.','One of the boys has signed your name much bigger than his own.','Go home for an evening','rest','Invite them to watch','fans'],
      ['There is still a mark on the kitchen door at your old height. Your father adds a new one.','Three seats at the back fill before the doors officially open.']],
    ['An extra bowl','senior',[2,7,2],
      ['The pot is one bowl short. A recruit has been hiding his portion for the stray cat at the gate.','Share your portion','bond','Buy more fish','gift'],
      ['The cat has brought two kittens. Your portion is getting smaller.','The fishmonger has started setting aside the heads. “For your smallest wrestlers.”','Build a shelter','sta','Ask the fishmonger to adopt them','fans'],
      ['Three little heads appear under the steps at the sound of a knife on a board.','The fishmonger visits with a picture. The kittens sleep on the till.','Name them after champions','fans','Enter them on the chore chart','appr'],
      ['There are three tiny grand champions on the back of this year’s calendar.','All three are on mouse duty. Nobody has asked them to sweep.']],
    ['Lights out','senior',[3,6,3],
      ['The youngest recruit counts the ceiling boards every night. At one hundred he starts again.','Stay up and listen','bond','Trade him your bed by the window','rest'],
      ['In the baths he finally tells you he misses the sound of trains.','He can hear the last train from your bed. It reminds him of home.','Walk to the station','sta','Teach a breathing rhythm','bal'],
      ['He knows the evening timetable by heart now.','He taps the pattern on the wall when he thinks you are awake.','Leave him a reading lamp','gift','Let him wake you for dawn practice','appr'],
      ['A folded timetable lies in the pool of light. He is sound asleep.','On the first morning he beats you to the ring. On the second he wakes the whole house.']],
    ['An old draw','rival',[4,8,5],
      ['Your rival brings a photograph of two barefoot children landing together. “Call it. Who touched first?”','Give him the point','respect','Ask for a better angle','tec'],
      ['He has pencilled a win beside his name, then rubbed it out again.','A second photograph has turned up. The referee is looking the other way.','Keep looking together','respect','Recreate the landing','bal'],
      ['Neither of you can find a witness.','You both have grass stains on the same knee.','Record a draw','respect','Settle it in a practice ring','pow'],
      ['“Fine,” he says. “Put it in ink this time.”','At sunset you are still tied. The groundskeeper takes the ball of straw home.']],
    ['A bell in the rain','master',[5,1,5],
      ['The little bell rope has snapped. The caretaker is trying to reach the end with a broom.','Climb up and tie it','pow','Offer an old belt','appr'],
      ['Your knot holds, but the children cannot reach it.','The caretaker sends back the belt, cut neatly into three lengths.','Braid a longer rope','tec','Build a wooden step','sta'],
      ['The bell rings all morning as the little ones take turns.','A child stands on the new step holding a note. “Who do I thank?”','Tell them the caretaker did it','appr','Organize a festival bout','fans'],
      ['The old man bows so low that his hat rolls down the steps.','The smallest child wins the loudest cheer. She bows to the bell.']],
    ['The slow lane','senior',[6,0,6],
      ['Your senior lowers himself into the water one inch at a time. He catches you watching. “Old legs.”','Ask about his first injury','bond','Offer to carry the laundry','sta'],
      ['He points to the corner where he fell. “I tried to lift before my feet were set.”','He has come early to repay the favour with a private lesson.','Practise setting both feet','bal','Study his grip switch','tec'],
      ['He lets you lean on him until you find the floor with both soles.','He changes hands under the surface. You feel the turn before you see it.','Trade him a lesson','bond','Set aside a recovery afternoon','rest'],
      ['For the first time you hear him say, “Show me again.”','He takes the stairs two at a time on the way home.']],
    ['The missing banner','master',[7,2,4],
      ['A stallholder has painted your name on a banner. One brushstroke has run in the rain.','Help repaint it','tec','Hang it as it is','fans'],
      ['The repaired cloth is drying over the kitchen stove.','A visitor says the stray mark looks like a shooting star.','Cook for the painters','appr','Sell little copies at the gate','income'],
      ['A dozen people turn up for supper carrying paint pots.','A little boy waves the first copy until the stick snaps.','Hang it over the practice ring','fans','Give it to the youngest fan','bond'],
      ['The cloth ripples every time somebody hits the floor.','The little banner is taller than its new owner.']],
    ['Room on the shelf','master',[8,1,8],
      ['There is an empty space between two cups. “That one was won by a man who never turned professional.”','Ask for his name','bond','Polish the empty stand','appr'],
      ['You find his name on a stained kitchen roster. He fed six champions.','Beneath the stand you find a recipe for enough stew to feed thirty.','Copy the recipe','rest','Look up his surviving teammates','fans'],
      ['The recipe is in your own handwriting now, tucked behind a photograph.','A former teammate arrives with a dented aluminium ladle.','Put up a plaque','gift','Display the ladle and recipe','appr'],
      ['His granddaughter comes to read his name and stays for lunch.','The shelf is full. Every new recruit knows who cooked here.']]
  ];
  const visitEffects={
    bal:['Balance +0.5',()=>gainFixed('bal')],pow:['Power +0.5',()=>gainFixed('pow')],
    sta:['Stamina +0.5',()=>gainFixed('sta')],tec:['Technique +0.5',()=>gainFixed('tec')],
    bond:['Senior bond +1',()=>c.bond++],appr:['Approval +4',()=>c.appr=Math.min(100,c.appr+4)],
    gift:['Give 2 coins · Approval +6',()=>{c.coins-=2;c.appr=Math.min(100,c.appr+6)}],
    rest:['Fatigue −6',()=>fatg(-6)],fans:['Fans +3',()=>c.fans=(c.fans||0)+3],
    respect:['Rival respect +1',()=>c.arc.resp=(c.arc.resp||0)+1],income:['Coins +3',()=>c.coins+=3]
  };
  function gainFixed(k){c.s[k]=Math.min(100,c.s[k]+.5)}
  const visitLog=i=>c.yard?.stories[i]||{picks:[],last:-1};
  const visitNow=()=>c.hist.length*5+c.wk;
  const freeVisit=()=>c.wk<=4 && c.yard?.last!==visitNow();
  const visitors=room=>visits.map((v,i)=>i).filter(i=>{
    const s=visitLog(i);
    return visits[i][2][s.picks.length]===room && !(i===4&&c.rival.out>0);
  });
  const visitOpen=i=>freeVisit() && visitLog(i).last<c.hist.length;
  const roomActive=r=>visitors(r).some(visitOpen);
  const crew=i=>visits[i][1]==='senior' && c.stable==='own'?'master':visits[i][1];
  function mapLink(){
    const n=places.filter((_,i)=>roomActive(i)).length;
    return `<button class="map-link" data-a="c:grounds"><span class="map-mini" aria-hidden="true">${groundsArt()}</span>
      <span><b>Explore the stable</b><small>${n?n===1?'1 stop with a new story':n+' stops with new stories':freeVisit()?'Browse the grounds':'Visit the rooms and your journal'}</small></span><i>›</i></button>`;
  }
  function mapPage(){
    const totals=visits.filter((_,i)=>visitLog(i).picks.length===3).length;
    const hint=c.wk>4?'Tournament day · Stories resume next week':freeVisit()?
      places.some((_,i)=>roomActive(i))?'Choose one conversation before practice. Gold marks a new story.':'New chapters arrive after the tournament.':
      'You’ve had your visit this week. You can still explore.';
    const stops=places.map(([name],i)=>{
      const n=visitors(i).filter(visitOpen).length;
      return `<button class="stop${n?' live':''}" style="left:${(122+238*(i%3))/7.2}%;top:${(231+185*Math.floor(i/3))/6.55}%" data-a="c:room:${i}" aria-label="${name}${n?', '+n+' new':''}">${i===0?'Dojo':name}${n?'<i>'+(n>1?n:'◆')+'</i>':''}</button>`;
    }).join('');
    show(`<div class="walk"><p class="eyebrow">${BASHO[c.bi][1]} · Year ${c.year} · ${c.wk>4?'Tournament':('Week '+c.wk)}</p>
      <h2>${stb().name} stable</h2><p class="small">${hint}</p>
      <div class="grounds-map">${groundsArt()}${stops}</div>
      <div class="btns yard-actions"><button data-a="c:journal">Journal · ${totals}/9</button>
      <button data-a="c:${c.wk<=4?'plan':'enter'}" class="primary">${c.wk<=4?'Plan this week':'Enter tournament'}</button>
      <button data-a="c:hub">Back to the stable</button></div></div>`);
  }
  function roomPage(room){
    const [name,bg,action,text]=places[room], ids=visitors(room).sort((a,b)=>Number(visitOpen(b))-Number(visitOpen(a)));
    const actors=[...new Set(ids.map(crew))].slice(0,2);
    const note=[c.inj?'Recover before hard practice.':'The clay is swept. Your partner is warming up.',
      'The stablemaster has left your training book open on the desk.',
      'Someone is skimming the broth. Chopsticks clatter in the next room.',
      'Robes air on the rail above your folded bedding.',rivalStatus()||'Two sets of tracks lead to the gate.',
      'A length of damp rope hangs above the stone steps.',
      c.inj?PART[c.inj.part]+' · '+c.inj.weeks+' weeks to heal.':'Steam curls around the rafters. A bucket tips over.',
      paperNote(),'You find your name on the ranking sheet. '+rankName(c.rank)+'.'][room];
    const fallback=action==='plan'&&c.wk>4?['enter','Enter the tournament']:action==='shrine'&&c.stable==='own'?['dojo','Your stable']:
      action==='home'&&dj()?['dojo','Your stable']:[action,text];
    const buttons=ids.map(i=>{
      const log=visitLog(i), label=log.last===c.hist.length?'After the tournament':c.wk>4?'After the tournament':freeVisit()?'Talk to '+castFig(crew(i)).label:'Next week';
      return `<button ${visitOpen(i)?'data-a="c:visit:'+i+'" class="primary"':'disabled'}>${visits[i][0]}<small>${label} · Chapter ${log.picks.length+1} of 3</small></button>`;
    }).join('');
    show(`<p class="eyebrow">${stb().name} · ${c.coins} coins</p><h2>${name}</h2>
      ${careerScene(bg,[castFig('you','neutral'),...actors.map(k=>castFig(k,'grin'))],258)}
      <p class="lede">${note}</p><div class="btns">${buttons}
      <button data-a="${fallback[0]==='look'?'look:c':'c:'+fallback[0]}">${fallback[1]}</button>
      <button data-a="c:grounds">Back to the grounds</button></div>`);
  }
  function episode(i,n){
    const arc=visits[i], answers=visitLog(i).picks, scene=arc[3+n];
    const line=scene[n?answers[n-1]:0];
    return {line,options:[0,1].map(a=>scene.slice(1+Number(n>0)+2*a,3+Number(n>0)+2*a))};
  }
  function journal(){
    const pages=visits.map(([title,who,rooms],i)=>{
      const {picks}=visitLog(i), done=picks.length===3;
      const where=done?'Complete':i===4&&c.rival.out>0?'Away injured':places[rooms[picks.length]][0];
      const notes=picks.map((pick,n)=>{
        const ep=episode(i,n);
        return `<p>${ep.line}</p><b>${ep.options[pick][0]}</b>`;
      }).join('');
      return `<details class="career-path"><summary>${title}<small>${picks.length}/3 · ${where}</small></summary>
        <div class="path-body">${notes}${done?'<p>'+visits[i][6][picks[2]]+'</p>':'<div class="btns"><button data-a="c:room:'+rooms[picks.length]+'">Visit '+places[rooms[picks.length]][0]+'</button></div>'}</div></details>`;
    }).join('');
    show(`<p class="eyebrow">${c.name} · Life outside the ring</p><h2>Stable journal</h2><p class="small">Each story continues at a new tournament. Look inside to find the next stop.</p>${pages}
      <div class="btns"><button data-a="c:grounds">Explore the stable</button><button data-a="c:hub">Back</button></div>`);
  }
  function walkAct(action){
    if(c.q?.length||c.t||c.pend)return hub();
    const [cmd,id,page,option,week]=action.split(':'),i=Number(id);
    if(cmd==='journal')return journal();
    if(!Number.isInteger(i)||!places[i])return mapPage();
    if(cmd==='room')return roomPage(i);
    const arc=visits[i],log=visitLog(i), n=log.picks.length, room=arc[2][n];
    if(n>=3||!visitOpen(i)||!visitors(room).includes(i))return mapPage();
    const {line,options}=episode(i,n),[name,bg]=places[room];
    const hero=careerScene(bg,[castFig('you','neutral'),castFig(crew(i),'neutral')],244);
    if(cmd==='talk' && +week===visitNow() && +page===n && /^[01]$/.test(option)){
      const [reply,effect]=options[+option], [reward,apply]=visitEffects[effect];
      if(effect!=='gift'||c.coins>=2){
        const yard=c.yard??={stories:{}};
        yard.last=visitNow();
        log.picks.push(+option);log.last=c.hist.length;yard.stories[i]=log;
        apply(); keep();
        const end=n===2?arc[6][+option]:'After the tournament, look for the next chapter at the '+places[arc[2][n+1]][0].toLowerCase()+'.';
        return show(`<p class="eyebrow">${arc[0]} · ${n+1}/3</p><h2>${reply}</h2>${hero}
          <p class="lede">${end}</p><p class="condition"><b>${reward}</b><span>Recorded in your journal</span></p>
          <div class="btns"><button data-a="c:plan" class="primary">Plan this week</button><button data-a="c:grounds">Explore the stable</button><button data-a="c:journal">Read your journal</button></div>`);
      }
    }
    show(`<p class="eyebrow">${name} · Chapter ${n+1}/3</p><h2>${arc[0]}</h2>${hero}
      <p class="lede story">${line}</p><div class="btns">${options.map(([reply,e],a)=>`<button ${e==='gift'&&c.coins<2?'disabled':''} data-a="c:talk:${i}:${n}:${a}:${visitNow()}">${reply}<small>${visitEffects[e][0]}</small></button>`).join('')}
      <button data-a="c:grounds">Decide later</button></div>`);
  }
  function hub() {
    sync(); if (!c) return dj() ? prospects() : intro();
    if (!c.t && c.ev!=null && EVENTS[c.ev]?.o) return resumeWeekChoice();
    if (c.q && c.q.length) return nextStory(); if (c.school != null && c.school < SCHOOL.length) return schoolCard(); if (c.t) return tourCard();
    const ready = c.wk > 4, T = (k, n) => `<button data-a="c:tab:${k}" class="${tab === k ? 'on' : ''}">${n}</button>`, act = ACTS[actOf(c.rank)];
    const body = { train: `<button data-a="c:style">Your wrestling style<small>${c.styleCard?.length?c.styleCard.map(k=>habits[k][0]).join(' · '):'Earn medals in morning practice'}</small></button><button data-a="c:moves">Techniques<small>${SK.filter(k => c.sk[k[0]]).length} of ${SK.length} learned${c.notebook && skill(c.notebook.focus) && !c.sk[c.notebook.focus] ? ' · Studying '+skill(c.notebook.focus)[1] : ''}</small></button><button data-a="c:tips">How career works</button>`,
      wrestler: `<button data-a="look:c">Your wrestler<small>Look, belt, ceremonial apron</small></button><button data-a="c:gear">Gear</button>${dj() ? `<button data-a="c:dojo">Your stable</button>` : `<button data-a="c:home">Home and savings<small>${c.coins} coins</small></button>`}${!dj() && c.rank.d === 6 && c.rank.n === -3 ? `<button data-a="c:retire">Retire and open your stable</button>` : ''}`,
      people: `<button data-a="c:rivals">Rivalry journal<small>${c.rival.name} ${c.rv[0]}–${c.rv[1]}${c.bv[0] + c.bv[1] ? ` · ${c.boss.name} ${c.bv[0]}–${c.bv[1]}` : ''}</small></button><button data-a="c:sheet">Ranking sheet<small>Where you stand, and who is around you</small></button>`,
      record: `<button data-a="c:journal">Stable journal</button><button data-a="c:troph">Trophy room<small>${c.hist.filter(h => h.yu === 1).length} championships</small></button><button data-a="c:hist">Career record<small>${c.hist.length} tournaments · ${c.prz.op + c.prz.fs + c.prz.te} special prizes · ${c.kin} gold stars</small></button><button data-a="ach:c">Achievements<small>${Object.keys(S().ach || {}).length} of ${ACH.length}</small></button>` }[tab] || '';
    show(`<div class="hcard"><canvas class="mini" width="320" height="300" data-spec="${youSpec()}"></canvas><div><p class="eyebrow">${stb().name} stable · Age ${c.age}</p><h2>${c.name}</h2><p class="rank">${rankName(c.rank)}${c.fl.kadoban ? ' · kadoban' : ''}</p>${epithet() ? `<p class="small">“${EPI[epithet()]}”</p>` : ''}<p class="small">${act[0]} · ${act[1]}</p></div></div>
    <div class="career-xp"><label for="career-xp"><b>Level ${c.lvl}</b><span>${c.xp} / ${need()} XP</span></label><progress id="career-xp" value="${c.xp}" max="${need()}"></progress></div>${statBlock()}
    <div class="next"><b style="flex-shrink:0">${ready ? 'Tournament time' : `Week ${c.wk} of 4`}</b><span>${BASHO[c.bi][2]} · ${BASHO[c.bi][1]} · Year ${c.year}</span></div>
    <div class="btns">${ready ? `<button data-a="c:enter" class="primary big">Enter the tournament</button>` : `<button data-a="c:plan" class="primary big">Plan this week</button>`}</div>
    ${tab==='train'?mapLink():''}
    ${c.stable !== 'own' && (!c.shrine || c.shrine.stage !== 'done' || tab === 'record') ? `<div class="btns"><button style="margin-top:9px" data-a="c:shrine">The Fourth Final<small>${shrineObjective()}</small></button></div>` : ''}
    ${(tab==='train'&&issueCount()<3&&(!ready||paperRequest()))||tab==='record' ? paperLink() : ''}
    <div class="tabs">${T('train', 'Train')}${T('wrestler', 'Wrestler')}${T('people', 'Rivals')}${T('record', 'Record')}</div>
    ${tab==='people'?juniorStatus():''}
    <div class="btns">${body}<button data-a="title">Save and quit to title</button></div>`);
  }
  function trophies() {
    const yus = c.hist.filter(h => h.yu === 1), cup = d => d === 6 ? '#e8b93a' : d === 5 ? '#c9c2b0' : '#c98f5a';
    show(`<h2>Trophy room</h2><p class="small">Everything ${c.name} has won.</p>
    <div class="troph">${yus.length ? yus.map(h => `<div><svg viewBox="0 0 40 44" width="46" height="50"><path d="M8 4h24v10a12 12 0 0 1-24 0z" fill="${cup(h.d)}" stroke="#1d1a1f" stroke-width="2"/><path d="M8 7H3a6 6 0 0 0 6 8M32 7h5a6 6 0 0 1-6 8" fill="none" stroke="#1d1a1f" stroke-width="2"/><rect x="17" y="25" width="6" height="8" fill="${cup(h.d)}" stroke="#1d1a1f" stroke-width="2"/><rect x="10" y="33" width="20" height="7" fill="#5a3b22" stroke="#1d1a1f" stroke-width="2"/></svg><b>${DIV[h.d].name}</b><span>${BASHO[h.b][0]} · Y${h.y} · ${h.w}–${h.l}</span></div>`).join('') : '<p class="small">No championships yet. The first one is the hardest.</p>'}</div>
    <div class="book one"><div class="${c.prz.op ? 'got' : ''}"><b>Outstanding Performance · ${c.prz.op}</b><span>Beat the best, or take the cup</span></div><div class="${c.prz.fs ? 'got' : ''}"><b>Fighting Spirit · ${c.prz.fs}</b><span>Eleven wins, or ten in your first top-division tournament</span></div><div class="${c.prz.te ? 'got' : ''}"><b>Technique · ${c.prz.te}</b><span>Ten wins, won three different ways</span></div><div class="${c.kin ? 'got' : ''}"><b>Gold stars · ${'★'.repeat(Math.min(10, c.kin)) || '–'}</b><span>A maegashira beating the yokozuna</span></div><div class="${c.fans >= 100 ? 'got' : ''}"><b>Fans · ${Math.round(c.fans || 0)}</b><span>They grow with wins, prizes and tours</span></div></div>
    <div class="btns"><button data-a="c:hub" class="primary">Back</button></div>`);
  }
  const arcNames = { prodigy: 'Prodigy', legend: 'Legend', journey: 'Journeyman', yoyo: 'Up and down', late: 'Late bloomer', never: 'Still waiting', fade: 'Fading name' };
  function profileButton(e, from) {
    return `<button class="wrestler-link" data-a="c:folio:${from}:${c.world.indexOf(e)}">${e.name}</button>`;
  }
  function worldJournal(e) {
    return e.moments.map(m => '<p class="small story"><b>' + worldDate(m) + '</b> · ' + worldLine(m) + '</p>').join('');
  }
  function worldHeadlines() {
    if (!c.worldNews?.length) return '';
    const rows = c.worldNews.map(row => {
      const {id,name,m} = row;
      const e = c.world.find(x => x.id === id && x.name === name);
      return '<div class="got"><b>' + (e ? profileButton(e, 'rivals') : name) + '</b><span>' + worldDate(m) + ' · ' + worldHeadline(row) + '</span></div>';
    });
    return '<h3>Around the stables</h3><div class="book one">' + rows.join('') + '</div>';
  }
  function wrestlerProfile(from, slot) {
    const e = c.world && c.world[slot], back = from === 'sheet' ? 'sheet' : from === 'tour' ? 'tour' : 'rivals';
    if (!e) return rivals();
    const f = foeFrom(e), arc = e.arc;
    show(`<p class="eyebrow">Career record</p><h2>${e.name}</h2>${cardArt([opponentFigure(f)], 'hall')}
      <p class="small">${arc ? arcNames[arc] + ' · ' : ''}${STYLE[e.arche]} · ${f.mass} kg</p>
      <dl class="folio"><div><dt>Your head-to-head</dt><dd>${e.yw + e.yl ? e.yw + '–' + e.yl : 'Yet to meet'}</dd></div><div><dt>Age / pro debut</dt><dd>${e.age} / ${e.deb ?? 'unrecorded'}</dd></div>
      <div><dt>Winning records</dt><dd>${e.bn == null ? 'Unrecorded' : (e.kk || 0) + ' of ' + e.bn}</dd></div>
      ${e.liveRecord ? `<div><dt>After your bout</dt><dd>${e.liveRecord.w}–${e.liveRecord.l}</dd></div>` : ''}
      ${e.rec ? `<div><dt>Last tournament</dt><dd>${e.rec[0]}–${e.rec[1]}</dd></div>` : ''}
      </dl>
      ${e.moments?.length ? '<h3>Career highlights</h3>' + worldJournal(e) : ''}
      ${studyHint(f)}<p class="small">${SCOUT[e.arche] || ''}</p><div class="btns"><button class="primary" data-a="c:${back}">Back to ${back === 'sheet' ? 'rankings' : back === 'tour' ? 'bout card' : 'rivals'}</button></div>`);
  }
  // Store finish families only for wins. A slip, a default or an unknown result teaches no counter.
  function finishCategory(kim) {
    return KCAT[kim] || (NAGE[kim]?'throw':TRIPS[kim]?'trip':PULLS[kim]?'pull':null);
  }
  function studyTag(kim) {
    const k=finishCategory(kim);
    return k==='push'?'thrust':k==='belt'?'grab':k;
  }
  function studied(tags=[]) {
    // Newest first, so a tie favours the newest evidence.
    let best=null, count=1;
    for(const tag of tags) if(tag && STUDY[tag]){
      const n=tags.filter(t=>t===tag).length;
      if(n>count){best=tag;count=n;}
    }
    return best;
  }
  function worldResult(f,win,kim,lines,byDefault=false) {
    const e=c.world?.find(x=>x.id===f.wid && x.name===f.name);
    if(!e)return;
    // Only a settled regular bout counts toward the record. A playoff still
    // counts in the head-to-head below, never as an extra scheduled day.
    if (c.t?.opp === f && f.rec) {
      const n = c.t.n, need = Math.ceil(n / 2);
      const w = f.rec[0] + (win ? 0 : 1), l = f.rec[1] + (win ? 1 : 0);
      const duel = byDefault ? 0 : win && l === need ? -1 : !win && w === need ? 1 : 0;
      e.liveRecord = {n, w, l, duel};
      if (duel) lines.push(f.name + ' is ' + w + '–' + l + (win ? '. Your win sealed his losing record.' : '. He secured his winning record against you.'));
    }
    // A default affects the standings, but the two men never faced each other.
    if(byDefault)return;
    const before=studied(e.reads);
    if(win){e.yw++; e.reads=[studyTag(kim),...(e.reads||[])].slice(0,3);}
    else {e.yl++; if(e.reads)e.reads.pop();}
    const after=studied(e.reads);
    if(after && before!==after)lines.push(e.name+' has started training against your '+STUDY[after]+'. Change your finish next time.');
  }
  function studyHint(f) {
    if(!f.study)return '';
    const plan={thrust:'Close in and take the belt.',grab:'Keep his hands away and drive with thrusts.',pull:'Stay low and work forward.',trip:'Stay square and push him back.',throw:'Keep him off the belt and drive straight.'};
    return '<p class="small"><b>He studies your '+STUDY[f.study]+'.</b> '+plan[f.study]+'</p>';
  }
  function rivalOrigin() {
    return c.rival.heir ? 'Our masters are glaring at each other across the aisle.' : c.fl.pro===1 ? 'That last shrine final was a fluke.' : c.fl.pro===0 ? 'Three finals to me. Counting from zero suits you.' : 'No rain under this roof. We finish it today.';
  }
  function rivalVoice(index) {
    return ({
      steady:['Same two marks. Same two feet.','Tomorrow I start from that spot.','I can do it again. Can you?'],
      reader:['I know where you look before you move.','Show me where you put that foot.','You looked down. That was enough.'],
      bull:['Try to move me. Go on.','Good. Again. Right now.','I told you I was coming straight through.'],
      trickster:['I brought a new trick. Or did I?','I was hoping you’d miss that.','You blinked first.']
    })[temperOf(c.rival)][index];
  }
  function recordRival(win,kim,lines,playoff=false) {
    const r=c.rival, last=r.log?.[0], prev=c.rvStudy, tag=studyTag(kim);
    const read=(playoff?c.t.po:c.t.opp)?.study || null;
    c.rv[win?0:1]++;
    if(win)c.t.gr=1;
    const entry={y:c.year,b:c.bi,playoff,win,kim:KIM[kim]?kim:null,tag};
    r.log=[entry,...(r.log||[])].slice(0,6);
    // Honour study in older careers until a full new window or a new repeated finish.
    c.rvStudy=studied(r.log.map(h=>h.win?h.tag:null)) || (r.log.length<6 && prev ? prev:null);
    const streak=entry.streak=last && last.win===win ? (last.streak||1)+1 : 1;
    const reaction=streak>=3 ? (win?'I’ve lost '+streak+' straight. '+(c.arc.resp>0?'See you at dawn?':'Stop bowing so politely.'):'That’s '+streak+' straight to me. '+(c.arc.resp>0?'We’ll work on it together.':'I have room on my wall for one more.')) :
      win && read && tag && tag!==read ? 'I spent all month on your '+STUDY[read]+'. You knew that.' :
      last && last.win===win && entry.kim && last.kim===entry.kim ? (win?'Twice the same way. I even knew it was coming.':'Twice now. You still leave me that opening.') :
      last && last.win!==win ? (win?'You took that one back.':'We’re even for last time.') : rivalVoice(win?1:2);
    lines.push(r.name+' · “'+reaction+'” You '+c.rv[0]+'–'+c.rv[1]+'.');
    if(read!==c.rvStudy)lines.push(c.rvStudy ? 'Next meeting · He is drilling against your '+STUDY[c.rvStudy]+'.' : 'He has stopped drilling against your '+STUDY[read]+'.');
    const p=r.pact;
    if(!mute && p?.stage==='done')recordSaga(entry,read,lines);
    if(mute || p?.stage!=='train')return;
    p.stage='answer'; p.win=win; p.kim=entry.kim;
    p.kept=prepared(p) && (!p.route || (win && (!p.avoid || !!tag && tag!==p.avoid)));
    if(p.kept && p.route){
      c.coins+=6; c.fans=(c.fans||0)+12;
      lines.push('The second page · The paper pays for the rematch story. Coins +6 · Fans +12.');
    }else if(p.kept){
      c.arc.resp+=2; c.s.tec=Math.min(100,c.s.tec+2);
      lines.push('The second page · He returns your practice notes. Respect +2 · Technique up to +2.');
    }else{
      c.arc.resp--;
      lines.push('The second page · '+(prepared(p)?'The result broke your promise.':'You ran out of practice mornings.')+' Respect −1.');
    }
  }
  function prepared(p){return p.work.length>=(p.route?2:1);}
  // Each chapter owns its original evidence, even after the six-bout log rolls over.
  const sagaTitles={stones:'Three stones',film:'The missing frame',cup:'Two seats on the train'};
  function sagaPlan(s,i=s.choice){
    if(s.id==='stones')return i ?
      {name:'Close the gate',study:null,resp:-1,story:'At dawn you hear his sandals stop outside. You keep the bolt drawn. After a while the footsteps turn back.',quote:'All right. Show me what you did in there.'} :
      {name:'Trade belt drills',study:'grab',resp:1,story:'He wraps your fingers around the cloth, one by one. By breakfast he can break your grip with his eyes shut.',quote:'I taught you that grip. I know how to peel it off.'};
    if(s.id==='film')return i ?
      {name:'Give him the last frame',study:s.tag,task:'Win with '+STUDY[s.tag],match:true,coins:4,story:'You splice the film back together. The paper offers a small fee if you can do it again with him watching for it.',quote:'I watched it fifty times. Try it again.'} :
      {name:'Leave the reel short',study:s.read,task:'Win without '+STUDY[s.read],match:false,fans:5,story:'You pocket the strip. The sports page runs a poll on whether you can fool him twice.',quote:'I still think you’ll go back to your old finish.'};
    return i ?
      {name:'Call for a public rematch',study:s.tag||'thrust',task:'Win the rematch',coins:3,fans:8,story:'By the next station a sponsor has called. Across the aisle he is already drawing the opening exchange.',quote:'They’ve sold every seat. Give them their money’s worth.'} :
      {name:'Ride home together',study:null,resp:1,story:'You agree to leave the scouting reports sealed for one meeting. He trades half a pickled plum for your last egg.',quote:'No notebooks. Just like we agreed on the train.'};
  }
  function sagaTerms(plan){
    const reward=[plan.coins?'Coins +'+plan.coins:'',plan.fans?'Fans +'+plan.fans:''].filter(Boolean).join(' · ');
    return [plan.name,plan.study?'He studies '+STUDY[plan.study]:'No targeted study',
      plan.task?plan.task+' for '+reward:plan.resp>0?'Respect +1':'Respect −1'].join(' · ');
  }
  function activeSaga(){return !mute && c?.rival?.saga?.find(s=>s.choice!=null && !s.result);}
  function rivalStudy(){
    const s=activeSaga();
    return s?sagaPlan(s).study:c.rvStudy||null;
  }
  function recordSaga(entry,read,lines){
    const r=c.rival, active=activeSaga();
    const {y,b,win,kim,tag,playoff,streak}=entry;
    if(active){
      const plan=sagaPlan(active);
      const paid=!!plan.task && win && (plan.match==null || !!tag && (tag===plan.study)===plan.match);
      if(paid){
        c.coins+=plan.coins||0;
        c.fans=(c.fans||0)+(plan.fans||0);
      }
      active.result={y,b,playoff,win,kim,paid};
      lines.push(sagaTitles[active.id]+' · '+sagaResult(active));
    }
    function remember(id){
      const saga=r.saga||(r.saga=[]);
      if(!saga.some(s=>s.id===id))saga.push({id,y,b,win,kim,playoff,tag,read});
    }
    if(playoff)remember('cup');
    if(!win && streak>=3)remember('stones');
    if(win && read && tag && tag!==read)remember('film');
  }
  function sagaResult(s){
    const h=s.result, plan=sagaPlan(s);
    const result=(h.win?'You won':'He won')+(h.playoff?' the playoff':' the rematch')+(h.kim?' by '+h.kim:'')+'.';
    if(s.id==='stones')return result+(h.win?' One stone moves down the rail.':' All three stones stay put.');
    if(!plan.task)return result;
    return result+(h.paid?(plan.coins?' Coins +'+plan.coins+'.':'')+(plan.fans?' Fans +'+plan.fans+'.':''):' Challenge missed.');
  }
  function sagaChapter(q){
    const r=c.rival;
    if(activeSaga() || r.out>0)return;
    // Only one promise per meeting. Keep simultaneous milestones for later.
    const pending=r.saga?.filter(s=>s.choice==null);
    if(!pending?.length)return;
    const s=pending.find(s=>s.id==='cup')||pending[0];
    const t=s.id==='stones'?
      'Three small stones sit on the practice rail. One for each time he beat you in a row.¶@rival:Move one to the other end when you beat me. I’ll come at dawn if you like.¶@you:And show you exactly how I mean to do it?' :
      s.id==='film'?
      'The projector rattles to a stop. He had prepared for your '+STUDY[s.read]+', but you won by '+(s.kim||STUDY[s.tag])+'. The strip in your palm shows the instant you switched.¶@rival:Funny. That’s the only bit missing.¶@you:The paper wants a prediction for our next bout.' :
      'The cup went to '+(s.win?'you':r.name)+'. On the platform a reporter offers you her microphone. Behind her, '+r.name+' has saved you the window seat.¶@rival:We can talk about the playoff for six hours. Or we can put the notebooks away and eat.';
    q.push({ch:'rivalSaga',id:s.id,e:'The rival',h:sagaTitles[s.id],t:t+'¶For your next official meeting only.',o:[0,1].map(i=>sagaTerms(sagaPlan(s,i)))});
  }
  function rivalSaga(i,e){
    const s=c.rival.saga?.find(x=>x.id===e.id);
    if(!s || s.choice!=null || activeSaga())return;
    s.choice=i;
    const plan=sagaPlan(s);
    if(plan.resp)c.arc.resp+=plan.resp;
    return ['The rival',sagaTitles[s.id],plan.story+'¶'+sagaTerms(plan)];
  }
  function sagaJournal(){
    const pages=c.rival.saga||[];
    if(!pages.length)return '';
    const date=h=>'Y'+h.y+' '+BASHO[h.b][0];
    return '<details class="bout-detail" open><summary>Rivalry chapters</summary>'+pages.map(s=>
      '<p class="small"><b>'+sagaTitles[s.id]+' · '+date(s)+'</b><br>'+(s.win?'Win':'Loss')+(s.playoff?' in the playoff':'')+(s.kim?' · '+s.kim:'')+
      (s.id==='film'?' against his study of '+STUDY[s.read]:'')+
      (s.choice==null?'<br>Still to discuss':'<br>'+sagaTerms(sagaPlan(s))+'<br>'+(s.result?date(s.result)+' · '+sagaResult(s):'Next official meeting'))+'</p>'
    ).join('')+'</details>';
  }
  function rivalStatus() {
    const p=c?.rival?.pact;
    if(p?.stage==='train'){
      if(!p.route)return prepared(p)?'Visited · Meet him in competition':'Visit your rival before the rematch';
      return 'Drills '+p.work.length+'/2 · Win'+(p.avoid?' without '+STUDY[p.avoid]:' the rematch');
    }
    if(p?.stage==='answer')return p.kept?'Promise kept':'Broken promise';
    const s=activeSaga();
    if(s){
      const plan=sagaPlan(s);
      return sagaTitles[s.id]+' · '+(plan.task || plan.name);
    }
    return c?.rvStudy?'Studies your '+STUDY[c.rvStudy]:'';
  }
  function rivalMorning(m) {
    const p=c.rival.pact;
    if(mute || p?.stage!=='train' || prepared(p) || p.work.includes(m))return false;
    return p.route ? ['feet','belt','teppo','push'].includes(m) : m==='degeiko' && !(c.rival.out>0);
  }
  function rivalWeek(m,lines) {
    if(!rivalMorning(m))return;
    c.rival.pact.work.push(m);
    lines.push('The second page · '+rivalStatus()+'.');
  }
  function rivalChapter(q) {
    const r=c.rival, p=r.pact, h=r.log;
    if(mute)return;
    if(p?.stage==='done')return sagaChapter(q);
    if(p?.stage==='answer'){
      const reply=p.kept ? p.win?'There. That’s how you got me. I drew it six times.':'You kept your word. I kept the win.' :
        !prepared(p)?'I left a space for practice. I’ll leave it blank.':p.win?'You won with the very thing you swore off.':'They want a story about how you lost. I said they’d have to ask you.';
      q.push({ch:'rivalInk',e:'The rival',h:p.kept?'Two signatures':'The empty line',
        t:'After the rematch, '+r.name+' opens the notebook on the station bench. '+(p.kim?'He has written “'+p.kim+'” across the top. ':'')+'A reporter waits by the ticket gate.¶@rival:'+reply+'¶@you:What do we tell her?¶@rival:We both wrote it. You decide.',
        o:['Trade notes in private · Technique up to +3, he grows stronger','Print the page · 8 coins, 15 fans, respect −1']});
      return;
    }
    if(p || r.out>0 || !h || (c.rv[0]+c.rv[1]<3 && !(h[1] && h[0].win===h[1].win)))return;
    const avoid=c.rvStudy || h.find(x=>x.win && x.tag)?.tag || null;
    const start=r.heir?'A postcard arrives from the stable across the river.':'Another postcard of his front gate arrives.';
    q.push({ch:'rivalPage',e:'The rival',h:'The second page',avoid,
      t:start+' This time it is tucked into a notebook. On page one, '+r.name+' has drawn your last bout'+(h[0].kim?' · '+h[0].kim:'')+'. On page two, just two starting marks.¶@rival:'+rivalVoice(0)+' What will we put here?¶Make a promise for your next official meeting. Miss it and lose one respect.',
      o:['Visit his stable once · Respect +2, Technique up to +2 even in defeat','Train two different basics and win'+(avoid?' without '+STUDY[avoid]:'')+' · 6 coins, 12 fans']});
  }
  function rivalPage(i,e) {
    c.rival.pact={stage:'train',route:i,avoid:i?e.avoid:null,work:[]};
    return ['The rival','The second page',i?
      'You tell the local paper to save a column for the rematch.¶@rival:I’m keeping the clipping either way.¶Choose two different mornings from footwork, belt drills, teppo and pushing rounds. '+rivalStatus()+'.':
      '@you:Keep the gate open. I’ll come draw it with you.¶@rival:Bring breakfast.¶Use a morning to visit his stable before your next official meeting. The practice result is up to you.'];
  }
  function rivalInk(i) {
    const p=c.rival.pact;
    if(p?.stage!=='answer')return;
    p.stage='done'; p.choice=i;
    if(i){
      c.coins+=8; c.fans=(c.fans||0)+15; c.arc.resp--;
      return ['The rival','The Sunday edition','Your drawings take up half the sports page. Someone has given you both magnificent eyebrows.¶@rival:I’m charging you for the frame.¶8 coins · 15 fans · Respect −1.'];
    }
    c.rivalBoost=(c.rivalBoost||0)+.025; c.s.tec=Math.min(100,c.s.tec+3);
    return ['The rival','In pencil','You turn the reporter down. By the time the last train pulls in, both of you have worked out how to reverse the finish.¶@rival:Next time, bring a rubber.¶Technique up to +3. He will be stronger from now on.'];
  }
  function rivalCard(f) {
    const r=c.rival,h=r.log?.[0],p=r.pact;
    const s=activeSaga();
    const quote=s?sagaPlan(s).quote:p?.stage==='train'?(prepared(p)?'Pencil’s ready.':'You left the page unfinished.') :
      h?.streak>=3?(h.win?'Today I break your streak.':'You look like you’re tired of losing.') :
      p?.stage==='done'?(p.choice?'Did you see the cartoon in the paper?':'I brought the notebook.') : rivalVoice(0);
    const memory=h?(h.win?'You won':'He won')+(h.playoff?' the playoff':' last time')+(h.kim?' by '+h.kim:'')+'. ':'';
    return '<p class="small">'+memory+'“'+quote+'”'+(s || p?.stage==='train'?' <b>'+rivalStatus()+'</b>':'')+'</p>'+studyHint(f);
  }
  function rivalJournal() {
    const r=c.rival, p=r.pact, h=r.log||[];
    const pact=p?.stage==='done'?(p.kept?'Promise kept':'Broken promise')+' · '+(p.choice?'Printed in the paper':'Private notes · stronger rival'):rivalStatus();
    const work=p?.route && p.stage==='train' && !prepared(p)?'<br>Pick two different mornings · '+['teppo','feet','belt','push'].map(k=>(p.work.includes(k)?'✓ ':'')+MORN.find(x=>x.k===k).n).join(', '):'';
    const detail=h.map(x=>'<p class="small"><b>Y'+x.y+' '+BASHO[x.b][0]+(x.playoff?' playoff':'')+' · '+(x.win?'Win':'Loss')+'</b> '+(x.kim?x.kim+' · '+KIM[x.kim][1]:'')+'</p>').join('');
    return '<div class="book one"><div class="got"><b>'+TEMPER[temperOf(r)][0]+' · '+r.name+'</b><span>'+TEMPER[temperOf(r)][1]+
      (r.visit==null?'':r.visit?'<br>Clinic · You brought mandarins':'<br>Clinic · You stayed away')+(p?'<br><b>The second page</b> · '+pact+work:'')+'</span></div></div>'+
      studyHint({study:rivalStudy()})+sagaJournal()+(detail?'<details class="bout-detail" open><summary>Recent official meetings · You '+c.rv[0]+'–'+c.rv[1]+'</summary>'+detail+'</details>':'');
  }
  function rivals() {
    const r = c.rival, warm = c.arc.resp > 0, spec = encodeURIComponent(JSON.stringify({ bg: 'duel', figs: [Object.assign(castFig('rival', warm ? 'grin' : 'angry'), { x: c.bv[0] + c.bv[1] ? 0.28 : 0.5 })].concat(c.bv[0] + c.bv[1] ? [Object.assign(castFig('boss', 'neutral'), { x: 0.72 })] : []) }));
    const nem = (c.world || []).filter(e => e.yw + e.yl > 0).sort((a, b) => (b.yw + b.yl) - (a.yw + a.yl)).slice(0, 6);
    const ARCN = arcNames, topW = (c.world || []).slice().sort((a, b) => b.lv - a.lv).slice(0, 8); topW.forEach(arcOf);
    const who = worldHeadlines() + (topW.length ? `<h3>Who's who at the top</h3><div class="book one">${topW.map(e => `<div class="got"><b>${profileButton(e, 'rivals')} · ${ARCN[e.arc] || ''}</b><span>${e.age} years old · turned professional at ${e.deb} · ${e.bn || 0} tournaments, ${e.kk || 0} winning records${e.yw + e.yl ? ` · you ${e.yw}–${e.yl}` : ' · not yet met'}</span></div>`).join('')}</div>` : '')
      + ((c.hof || []).length ? `<h3>Hall of fame</h3><div class="book one">${c.hof.slice().reverse().map(h => `<div class="got"><b>${h.n} · retired at ${h.a}</b><span>${ARCN[h.arc] || 'Wrestler'} · ${h.bn} tournaments, ${h.kk} winning records${h.yw + h.yl ? ` · you ${h.yw}–${h.yl}` : ''}</span>${h.moments?.length ? `<details><summary>Career highlights</summary>${worldJournal(h)}</details>` : ''}</div>`).join('')}</div>` : '');
    const directory = `<details class="bout-detail"><summary>All active world wrestlers (${c.world.length})</summary><div class="folio-list">${c.world.slice().sort((a,b) => a.name.localeCompare(b.name)).map(e => profileButton(e, 'rivals')).join('')}</div></details>`;
    const show = h => { if (mute) return; const k = h.lastIndexOf('<div class="btns">'); api.show(k >= 0 ? h.slice(0, k) + who + directory + h.slice(k) : h + who + directory); };
    show(`<h2>Rivals</h2><canvas class="cast" width="640" height="300" data-spec="${spec}"></canvas>
    ${rivalJournal()}
    <div class="book one"><div class="got"><b>${r.name} · your rival</b><span>${r.stable != null ? STABLES[r.stable].name + ' stable · ' : ''}${STYLE[r.arche] || ''}<br>Head to head ${c.rv[0]}–${c.rv[1]} · ${warm ? 'friends, mostly' : c.arc.resp < 0 ? 'there is no love lost' : 'it is complicated'}${r.out > 0 ? ' · injured' : ''}</span></div>
    ${c.bv[0] + c.bv[1] || c.rank.d >= 3 ? `<div class="got"><b>${c.boss.name} · the prodigy</b><span>${c.boss.ret ? 'Retired' : c.fl.byoko ? 'Yokozuna' : 'Unbeaten in his division'} · you against him ${c.bv[0]}–${c.bv[1]}</span></div>` : ''}
    ${nem.map(e => `<div><b>${profileButton(e, 'rivals')}</b><span>${STYLE[e.arche]} · age ${e.age} · you ${e.yw}–${e.yl}</span></div>`).join('')}</div>
    <div class="btns"><button data-a="c:hub" class="primary">Back</button></div>`);
  }
  function sheet() {
    const L0 = lv(c.rank), D = DIV[c.rank.d], rows = (c.world || []).map(e => ({ n: e.name, lv: e.lv, e })).concat([{ n: c.name, lv: L0, you: 1 }]);
    if (!(c.rival.out > 0)) rows.push({ n: c.rival.name, lv: L0 + clamp((c.rv[1] - c.rv[0]) * 0.012, -0.05, 0.05) + 0.004, rival: 1 });
    if (c.boss && !c.boss.ret && c.rank.d >= 3) rows.push({ n: c.boss.name, lv: c.fl.byoko ? 1 : 0.9, boss: 1 });
    rows.sort((a, b) => b.lv - a.lv); const me = rows.findIndex(x => x.you), lo = Math.max(0, me - 7), part = rows.slice(lo, lo + 15);
    const tl = {}; { let oz = 0, sk2 = 0, ko = 0, mg = 0; rows.forEach((x, i) => { const v = x.you ? null : x.lv; let L; if (x.you) { tl[i] = rankName(c.rank); if (c.rank.d === 6) { if (c.rank.n === -2) oz++; else if (c.rank.n === -1) sk2++; else if (c.rank.n === 0) ko++; else mg = Math.max(mg, c.rank.n * 2); } return; }
      if (v >= 0.985 || x.boss && c.fl.byoko) L = 'Yokozuna'; else if (v >= 0.94 && oz < 3) { oz++; L = 'Ozeki'; } else if (v >= 0.9 && sk2 < 2) { sk2++; L = 'Sekiwake'; } else if (v >= 0.86 && ko < 2) { ko++; L = 'Komusubi'; } else if (v >= 0.68) { mg++; L = 'Maegashira ' + Math.min(17, Math.ceil(mg / 2)) + (mg % 2 ? ' E' : ' W'); }
      else if (v < 0.04) L = 'Maezumo'; else { L = 'Jonokuchi'; for (let d2 = 5; d2 >= 1; d2--) { const D2 = DIV[d2]; if (v >= D2.lo) { L = D2.name + ' ' + clamp(Math.round(1 + (D2.hi - v) / (D2.hi - D2.lo) * (D2.n - 1)), 1, D2.n) + (i % 2 ? ' W' : ' E'); break; } } } tl[i] = L; }); }
    const lab = i => tl[i];
    show(`<p class="eyebrow">${BASHO[c.bi][0]} tournament · Year ${c.year}</p><h2>Ranking sheet</h2><p class="small">The men around you on the sheet. They climb, they age, they retire. Your record against each is on the right.</p>
    <div class="banz">${part.map((x, k) => { const i = lo + k; return `<div class="${x.you ? 'me' : x.rival ? 'rv' : x.boss ? 'bs' : ''}"><i>${x.you ? rankName(c.rank) : lab(i)}</i><b>${x.e ? profileButton(x.e, 'sheet') : x.n}</b><span>${x.e ? (x.e.yw + x.e.yl ? x.e.yw + '–' + x.e.yl : '·') : x.rival ? c.rv[0] + '–' + c.rv[1] : x.boss ? c.bv[0] + '–' + c.bv[1] : 'you'}</span></div>`; }).join('')}</div>
    <div class="btns"><button data-a="c:hub" class="primary">Back</button></div>`);
  }
  function tips() {
    show(`<h2>How career works</h2><div class="help">
    <p><b>The loop</b> Four weeks of stable life, then a tournament. Six tournaments a year. Below Juryo you fight 7 bouts a tournament. In Juryo and Makuuchi you fight 15.</p>
    <p><b>Stats</b> Power is how hard you push and throw. Technique adds to every throw, pull and trip. Balance is how far you can lean before you fall. Stamina is how fast you recover in a bout.</p>
    <p><b>Weight</b> Heavier hits harder and is harder to move. Too heavy for your power and your stamina recovers slower.</p>
    <p><b>Fatigue</b> Hard training piles it up. Walk into a tournament tired and you start every bout short of breath, and injuries come easier.</p>
    <p><b>Injuries</b> A hurt knee costs balance, a shoulder costs power, a back costs technique. Rest and the clinic heal faster. You can fight hurt and risk making it worse, or sit out. Every bout you miss counts as a loss.</p>
    <p><b>Chores and your senior</b> Below Juryo, chores keep the stablemaster happy, and a happy stablemaster means better coaching. Attending your senior earns lessons.</p>
    <p><b>Morning drills</b> Pick a stat exercise and choose Play 3 rounds before choosing an afternoon. Each success adds 10% to the regular gain. Quick train skips the rounds.</p>
    <p><b>Mentoring</b> From Sandanme, look for Kohaku’s notebook under Rivals. Coach him in the afternoon to earn a dedication. The first session each tournament gives an extra lesson.</p>
    <p><b>The Gatepost</b> Answer a letter at the stable. Complete a marked activity before your next tournament. Open Record to reread the papers.</p>
    <p><b>Techniques</b> You start with the basics and one move from your stable. Take a technique lesson in the morning to drill a new move. Land it in the drill for double progress. Locked moves do nothing in a real bout.</p>
    <p><b>Coins</b> Spend them under Home and savings: an apartment, a kitchen, a treatment room, and in the top division an elder share. With the share, a yokozuna can retire, open his own stable and raise new wrestlers.</p>
    <p><b>Rising</b> A winning record moves you up, a losing record moves you down. Ozeki needs about 33 wins over three tournaments in the junior champion ranks. Yokozuna needs two championships in a row as ozeki, or close to it.</p>
    <p class="small">Rank movement here is a simplified model of the real ranking sheet. Stables, wrestlers and coin amounts are invented.</p></div><div class="btns"><button data-a="c:hub" class="primary">Back</button></div>`);
  }
  function hist() {
    const rows = c.hist.slice().reverse().map(h => `<div class="got"><b>Y${h.y} ${BASHO[h.b][0]} · ${rankName(h)}</b><span>${h.w}–${h.l}${h.yu === 1 ? ' · Champion' : h.yu === 2 ? ' · Runner-up' : ''}</span></div>`).join('');
    const yu = c.hist.filter(h => h.yu === 1).length, tw = c.hist.reduce((a, h) => a + h.w, 0), tl = c.hist.reduce((a, h) => a + h.l, 0);
    show(`<h2>Career record</h2><p class="small">${tw} wins, ${tl} losses · ${yu} championship${yu === 1 ? '' : 's'} · vs ${c.rival.name}: ${c.rv[0]}–${c.rv[1]}</p><p class="small">Special prizes: Outstanding Performance ${c.prz.op} · Fighting Spirit ${c.prz.fs} · Technique ${c.prz.te} · Gold stars ${c.kin}</p><div class="book one">${rows || '<div><b>No tournaments yet</b></div>'}</div><div class="btns"><button data-a="c:hub" class="primary">Back</button><button data-a="c:wipe">Retire and start over</button></div>`);
  }

  /* the week */
  const afterWork = {chores:5, attend:4, fans:3, mentor:3, eat:-8, rest:-22, clinic:-14};
  const nightlyRest = () => (c.home.apt ? 10 : 6) + (c.items?.sandals ? 1 : 0);
  const missesDuty = a => !sek() && a !== 'chores' && a !== 'attend' && !(a === 'mentor' && c.junior);
  function assignment(key) {
    const task=paperBeat();
    if (!task || paperRequest().met || !(task.keys.includes(key)||key==='rest'&&task.rest)) return '';
    return '<em>〒 The Gatepost</em>';
  }
  function planM() {
    const active = c.shrine && c.shrine.stage === 'build' && !shrineReady() && projects[c.shrine.route];
    const briefs={spar:'All stats · Win for more',degeiko:'All stats · Respect +1',lesson:'Learn a move',light:'Recover without risk'};
    const cards=MORN.filter(m => m.k !== 'degeiko' || !(c.rival.out > 0)).map(m=>{
      const cost=morningFatigue(m), note=m.st?STN[m.st]+' +'+f1(expectedGain(m.st,3.2)):briefs[m.k];
      const label=({feet:'Footwork',spar:'Sparring',degeiko:'Visit your rival'})[m.k]||m.n;
      return `<button data-a="c:m:${m.k}">${label}<small>${note}</small><span class="cost${cost<0?' ease':''}">Fatigue ${cost>0?'+':''}${cost}</span>${assignment(m.k)}${rivalMorning(m.k)?'<em>Rival promise</em>':''}${active&&active.keys.includes(m.k)?'<em>The Fourth Final · '+c.shrine.work+'/2</em>':''}</button>`;
    }).join('');
    show(`<p class="eyebrow">Week ${c.wk} of 4 · ${stb().name} stable</p><h2>Morning practice</h2>
      ${careerScene('dojo',[castFig('you'),castFig('senior')],196)}
      <div class="condition"><b>Fatigue ${Math.round(c.fat)}/100</b><span>${c.inj?'Injured · Half gains':c.fat>75?'Tired · Reduced gains':'Play drills for up to +30%'}</span></div>
      ${c.inj?'<p class="small">Hard practice can make your injury worse.</p>':''}
      ${c.rival.pact?.stage==='train'?'<p class="small"><b>The second page</b> · '+rivalStatus()+'</p>':''}
      <div class="btns practices">${cards}</div><div class="btns"><button data-a="c:hub">Back</button></div>`);
  }
  function aftOpts() {
    const o = [];
    if (!sek()) { o.push(['chores', 'Chores', 'Scrub the baths and take a kitchen shift. Approval +6.']); o.push(['attend', `Attend ${stb().senior}`, `Carry his bag and learn on the walk home. Bond +${c.appr>60?2:1} · Approval +1.`]); }
    else o.push(['fans', "Supporters' dinner", 'Sign autographs over dinner. Coins +5 · Weight +0.8 kg.']);
    if (c.junior) {
      const j=c.junior;
      const perk=j.last===c.hist.length?'Extra lesson complete this tournament.':
        'Extra '+juniorStat(j)+(j.role===0?' and Stamina':'')+' this afternoon.';
      o.push(['mentor','Coach Kohaku','Approval +4 and a little Technique. '+perk]);
    } else if (sek()) o.push(['mentor','Coach the juniors','Teach the recruits. The stablemaster approves, and teaching sharpens you.']);
    o.push(['eat', 'Second helping and a nap', 'A second bowl of stew to put on weight.']);
    o.push(['rest', 'Rest', `Rest your legs. Heal ${c.home.treat?'two extra weeks':'an extra week'}.`]);
    if (c.coins >= 3 || free()) o.push(['clinic', free() ? 'Clinic' : 'Clinic · 3 coins', 'Treatment and massage. Heal two extra weeks.']);
    return o;
  }
  const free = () => !!(c.stable === 'own' && dj().fac.clinic);
  function planA() {
    const m=MORN.find(x=>x.k===c.plan.m), mid=clamp(c.fat+morningFatigue(m),0,100);
    const rows=aftOpts().map(([key,name,desc])=>{
      const end=clamp(clamp(mid+afterWork[key],0,100)-nightlyRest(),0,100);
      return `<button data-a="c:a:${key}"><span class="forecast">Fatigue ${Math.round(end)}</span>${name}<small>${desc}${missesDuty(key)?' Approval −5.':''}</small>${assignment(key)}</button>`;
    }).join('');
    show(`<p class="eyebrow">Week ${c.wk} · Afternoon</p><h2>After the meal</h2>
      ${trainingSwitch(m.k)||'<p class="small"><b>'+m.n+'</b> · '+m.d+'</p>'}
      <div class="condition"><b>Fatigue ${Math.round(c.fat)} → ${Math.round(mid)}</b><span>After morning practice</span></div>
      <p class="small">End-of-week estimates include sleep. Events can change them.</p>
      <div class="btns afternoons">${rows}<button data-a="c:plan">Change morning</button></div>`);
  }
  const morningWork = {
    teppo: 'Strike cleanly, find a two-hit rhythm, then interrupt a shove.',
    belt: 'Take the inside grip, win both hands, then turn a tug into a bump.',
    feet: 'Reverse three drives at the straw. Watch for a false start.',
    push: 'Drive a partner back, keep your hips low and save your breath.'
  };
  // A medal unlocks a wrestling habit. Only two fit in a bout plan.
  // All modifiers apply to the career wrestler, never to a ranked build.
  const medals=['Beginner','Intermediate','Advanced','Master'];
  const habits={
    teppo:['First contact','Opening composure +15%','Better footing for the first 1.5 seconds.'],
    belt:['Silk knot','Technique +3%','Adds leverage to your belt techniques.'],
    feet:['Clay roots','Balance +2.5%','A wider margin before you tip.'],
    push:['Second breath','Recovery +8%','Regain stamina faster during the bout.']
  };
  const habitsOn = k=>c.styleCard?.includes(k) && medalLevel(k)>0;
  const medalLevel = key=>Math.max(c.morningBest?.[key]===3?1:0,c.medals?.[key]?.level||0);
  const exerciseName = key=>MORN.find(m=>m.k===key).n;
  function medalBook(){
    const rows=Object.entries(habits).map(([k,[name,reward,note]])=>{
      const level=medalLevel(k),active=habitsOn(k), marks=c.medals?.[k]?.scores||[];
      return `<section class="habit"><b>${name}</b><small>${exerciseName(k)}</small>
        <div class="stamps">${medals.map((q,i)=>`<span class="${i<level?'won':''}" title="${q} · ${marks[i]??(i===0?c.morningBest?.[k]:null)??0}/3">${['初','中','上','極'][i]}</span>`).join('')}</div>
        <p>${level?medals[level-1]+' medal':'No medal'} · Best ${marks[level-1]??c.morningBest?.[k]??0}/3</p>
        <strong>${reward}</strong><p>${note}</p>
        <button data-a="c:habit:${k}" aria-pressed="${!!active}" ${!level||(!active&&c.styleCard?.length>=2)?'disabled':''}>${active?'✓ Equipped':level?'Equip':'Earn a medal'}</button></section>`;
    }).join('');
    show(`<p class="eyebrow">Career · ${c.name}</p><h2>Your wrestling style</h2>
      <p class="small">Equip up to two habits before entering a tournament. Earn each with a perfect three-round set. Higher medals earn one-time XP.</p>
      <div class="habits">${rows}</div>
      ${cornerBook()}
      <div class="btns">${c.wk<=4?'<button data-a="c:plan" class="primary">Plan this week</button>':''}
      <button data-a="c:moves">Technique notebook</button><button data-a="c:hub">Back to the stable</button></div>`);
  }
  function trialOptions(k) {
    if(!c.plan.play)return '';
    const level=medalLevel(k), tier=c.plan.tier||0;
    const record=c.medals?.[k]?.scores?.[tier]??(tier?0:c.morningBest?.[k])??0;
    const changes={
      feet:['One false start','Earlier and later drives','An extra feint','Shorter recovery window'],
      belt:['Settle your grip','Less time to finish','Tug and bump faster','A tight follow-up window'],
      push:['Maintain pressure','Drive further','A longer, lower drive','Drive further on less breath'],
      teppo:['Read the shove','Sharper rhythm','A later shove','A tight one-two and early shove']
    };
    return `<div class="tiers">${medals.map((q,i)=>`<button ${i>level?'disabled':''} data-a="c:tier:${i}" aria-pressed="${i===tier}">${i<level?'✓ ':''}${q}</button>`).join('')}</div>
    <small>${changes[k][tier]} · Best ${record}/3<br>${tier<level?'Medal earned':'Win all 3 for '+(5*(tier+1))+' XP'+(!level?' and '+habits[k][0]:'')}</small>`;
  }
  function trainingSwitch(m) {
    if (!morningWork[m]) return '';
    const play = !!c.plan.play, best = medalLevel(m);
    return `<div class="help drill-choice"><b>${MORN.find(x=>x.k===m).n}${best ? ' · '+medals[best-1]+' medal' : ''}</b>
      <p>${morningWork[m]} Each success adds 10% to your gain. Both options cost the same fatigue.</p>
      <div class="btns" style="display:grid;grid-template-columns:1fr 1fr">
        <button data-a="c:train:play" aria-pressed="${play}" class="${play?'primary':''}">${play?'✓ ':''}Play 3 rounds</button>
        <button data-a="c:train:quick" aria-pressed="${!play}" class="${play?'':'primary'}">${play?'':'✓ '}Quick train</button>
      </div>${trialOptions(m)}<p class="small" style="margin-top:8px">Choose your afternoon below to begin.</p></div>`;
  }
  function morningGain(m, lines) {
    const rounds = c.pend?.type === 'morning', score = rounds ? c.pend.score : 0;
    const delta = gain(m.st, 3.2 * (1 + score * .1));
    lines.push(m.n + ' · ' + STN[m.st] + ' +' + f1(delta) + '.');
    if (!rounds) return;
    const best = c.morningBest || (c.morningBest = {});
    const level=medalLevel(m.k), tier=c.pend.tier||0;
    const record=((c.medals??={})[m.k]??={level,scores:[]});
    record.scores[tier]=Math.max(score,record.scores[tier]??(tier?0:best[m.k])??0);
    best[m.k] = Math.max(score, best[m.k] || 0);
    if(score===3 && tier===level && tier<4){
      record.level=level+1;
      xp(5*(tier+1));
      lines.push('<b>'+medals[tier]+' medal · '+(5*(tier+1))+' XP</b> '+(tier===0?'Equip '+habits[m.k][0]+' under Your wrestling style.':tier===3?'Your name goes on the training hall wall.':medals[tier+1]+' unlocked.'));
    }
    lines.push(`<b>${score}/3 rounds · Best ${record.scores[tier]}/3</b> ${score ? 'Your gain includes a '+score*10+'% bonus.' : 'You still earned the usual gain.'}`);
  }
  function runWeek() {
    if (c.plan.play && morningWork[c.plan.m]) {
      const m = MORN.find(x => x.k === c.plan.m);
      c.pend = { type: 'morning',tier:c.plan.tier||0 }; keep();
      return api.bout(pcfg(), { name: 'Practice partner', arche: 'dummy', mass: Math.round(c.kg) + (m.k === 'push' ? 12 : 0), skill: .3, str: .85, color: '#407183', skin: '#f3c9a0', pref: 'r' },
        bopt({ spar: true, drill: '_', morning: m.k, tier:c.pend.tier, label: m.n }));
    }
    if (c.plan.m === 'degeiko') { c.pend = { type: 'spar' }; keep(); return api.bout(pcfg(), rivalCfg(true), bopt({ spar: true, label: 'At ' + c.rival.name + '\'s stable' })); }
    if (c.plan.m === 'spar') { const e = genFoe(lv(c.rank) + rr(-0.02, 0.05)); e.name = pick(['Tetsu', 'Gonta', 'Kabu', 'Daizu', 'Hoshi']) + pick(NAME_B); c.pend = { type: 'spar' }; keep(); return api.bout(pcfg(), e, bopt({ spar: true, label: 'Practice bout' })); }
    if (c.plan.m === 'lesson') {
      const k = skill(c.plan.k);
      c.pend = { type: 'drill' }; keep();
      const how = k[0] === 'heavy' ? 'Both inside. Hold L HAND 0.6 s, tap R HAND to tug, then L HAND ↓.' : k[2] + '.';
      return api.bout(pcfg(), { name: 'Drill partner', arche: 'dummy', mass: Math.round(c.kg + 8), skill: 0.2, str: 0.8, color: '#8d99ae', skin: '#f3c9a0', pref: 'r' }, bopt({ spar: true, drill: k[0], label: 'Drill: ' + k[1], how }));
    }
    doWeek(null);
  }
  const paths = [
    {name:'Pressure', advice:'Meet his charge squarely. Once your hands reach him, tap PUSH twice with a short beat between taps. Pull as his balance breaks.', stat:'pow', moves:['shove','nodowa','heavy'], trials:[['charge','Win the opening collision'],['rhythm','Land two clean thrusts in rhythm'],['setup','Land a follow-up against an off-balance opponent']]},
    {name:'Belt wrestling', advice:'Approach low and reach with one hand, then work the other inside. Tug him forward before you turn for the throw.', stat:'tec', moves:['shoot','throw','bpull','lift','legthrow'], trials:[['inside','Take an inside grip'],['double','Get both arms inside his'],['setup','Land a follow-up against an off-balance opponent']]},
    {name:'Footwork and counters', advice:'Release the stick as his pull lands. If his shove falls short, step in and thrust before he regains his feet. When rocked backward, step sideways to recover.', stat:'bal', moves:['pull','swat','henka','trip','arm'], trials:[['defend','Brace against a pull or step with a throw'],['punish','Hit him in recovery after he misses'],['recover','Recover your footing early after a set-up']]}
  ];
  const parents = {nodowa:['shove'],heavy:['nodowa','throw'],throw:['shoot'],bpull:['throw'],lift:['shoot'],legthrow:['throw','trip'],swat:['pull'],henka:['swat'],trip:['pull'],arm:['swat','throw']};
  const grades = ['Novice','Apprentice','Journeyman','Specialist'];
  const targets = [[1,0,0],[2,1,0],[3,2,2]];
  const skill = id => SK.find(k => k[0] === id);
  function requirements(k) {
    const missing = (parents[k[0]] || []).filter(id => !c.sk[id]).map(id => skill(id)[1]);
    if (k[5] && c.s[k[5]] < k[6]) missing.push(STN[k[5]] + ' ' + k[6]);
    return missing;
  }
  function notebook() {
    return c.notebook || (c.notebook = {counts:{}, grades:{}, focus:null, last:[]});
  }
  function learnFromBout(evidence, lines, queue) {
    if (!evidence || !evidence.length) return;
    const book = notebook(), seen = new Set(evidence), notes = [];
    const trials = new Map(paths.flatMap(path => path.trials));
    for (const [key,label] of trials) if (seen.has(key) && (book.counts[key] || 0) < 3) {
      book.counts[key] = (book.counts[key] || 0) + 1;
      notes.push(label + ' (' + book.counts[key] + (book.counts[key] === 1 ? ' bout)' : ' bouts)'));
    }
    for (const path of paths) {
      let grade = book.grades[path.stat] || 0;
      while (grade < targets.length && targets[grade].every((n,i) => (book.counts[path.trials[i][0]] || 0) >= n)) {
        book.grades[path.stat] = ++grade;
        const delta = Math.min(2,100-c.s[path.stat]); c.s[path.stat] += delta;
        xp(10 * grade, queue);
        notes.push(path.name + ' · ' + grades[grade] + ' · +' + (10 * grade) + ' XP' + (delta ? ' and +' + f1(delta) + ' ' + STN[path.stat] : ''));
      }
    }
    const k = skill(book.focus), path = k && paths.find(p => p.moves.includes(k[0]));
    if (k && !c.sk[k[0]] && !requirements(k).length && path.trials.some(([id]) => seen.has(id))) {
      c.skp[k[0]] = Math.min(k[4], (c.skp[k[0]] || 0) + 1);
      if (c.skp[k[0]] === k[4]) { c.sk[k[0]] = 1; book.focus = null; notes.push('Learned ' + k[1] + '. ' + k[2]); }
      else notes.push(k[1] + ' · ' + c.skp[k[0]] + '/' + k[4] + ' toward learning it');
    }
    if (notes.length) { book.last = notes; lines.push('Stablemaster’s notebook · ' + notes.join('. ') + '.'); }
  }
  function lessonPick() {
    const rows = SK.filter(k => !c.sk[k[0]]).map(k => {
      const missing = requirements(k);
      return `<button ${missing.length ? 'disabled' : 'data-a="c:k:'+k[0]+'"'}>${k[1]}<small>${k[2]} · ${missing.length ? 'Needs '+missing.join(' and ') : (c.skp[k[0]] || 0)+'/'+k[4]+' learned'}</small></button>`;
    }).join('');
    show(`<p class="eyebrow">Week ${c.wk}</p><h2>Technique lesson</h2><p class="small">Land the move on your partner for two practice marks.</p><div class="btns">${rows || 'You know every technique.'}<button data-a="c:plan">Back</button></div>`);
  }
  function moves() {
    const book = notebook();
    if (c.sk[book.focus]) book.focus = null;
    const panels = paths.map(path => {
      const grade = book.grades[path.stat] || 0, goal = targets[grade], current = path.moves.includes(book.focus);
      const trials = path.trials.map(([id,label],i) => {
        const count = book.counts[id] || 0, n = goal ? goal[i] : targets[2][i];
        return n ? `<li>${label} <b>${Math.min(count,n)}/${n}</b></li>` : '';
      }).join('');
      const techniques = path.moves.map(id => {
        const k = skill(id), missing = requirements(k), known = c.sk[id];
        const status = known ? 'Learned' : missing.length ? 'Needs '+missing.join(' and ') : (c.skp[id] || 0)+'/'+k[4]+' marks';
        return `<div class="tree-node"><b>${k[1]}</b><small>${status}</small><p>${k[3]} ${k[2]}.</p>${known || missing.length ? '' : book.focus === id ? '<strong>Current focus</strong>' : '<button data-a="c:focus:'+id+'">Focus on '+k[1]+'</button>'}</div>`;
      }).join('');
      return `<details class="career-path" ${current ? 'open' : ''}><summary>${path.name}<small>${grades[grade]} · ${path.moves.filter(id=>c.sk[id]).length}/${path.moves.length} moves</small></summary><div class="path-body"><p>${path.advice}</p><b>${goal ? 'Next grade · '+grades[grade+1] : 'Specialist record'}</b><ul>${trials}</ul>${goal ? '<p>Earn '+10*(grade+1)+' XP and up to +2 '+STN[path.stat]+'.</p>' : ''}${techniques}</div></details>`;
    }).join('');
    show(`<p class="eyebrow">${c.name} · Level ${c.lvl} · ${c.xp}/${need()} XP</p><h2>Technique notebook</h2><p class="small">Choose a move to study. In sparring or a tournament, apply any of its discipline’s three skills for one mark per bout, even in defeat. Weekly drills teach the move directly.</p>${panels}${book.focus ? '<p class="small">For your focus · '+paths.find(p=>p.moves.includes(book.focus)).trials.map(x=>x[1]).join(' / ')+'.</p>' : ''}${book.last.length ? '<div class="help"><b>Last entry</b><p>'+book.last.join('. ')+'.</p></div>' : ''}<div class="btns">${termButton()}<button data-a="c:hub">Back to stable</button></div>`);
  }
  const morningFatigue = m => m.f
    - (canPrint() && c.paper.issues[2].pick===1 && ['feet','belt'].includes(m.k) ? 3 : 0)
    - (legacy() === 0 && (m.k === 'spar' || m.k === 'degeiko') ? 4 : 0);
  function doWeek(spar, used, evidence) {
    const L = [], m = MORN.find(x => x.k === c.plan.m), a = c.plan.a, hard = m.k !== 'light';
    if (m.k === 'spar' || m.k === 'degeiko') learnFromBout(evidence,L);
    if (m.st) morningGain(m, L);
    else if (m.k === 'spar') { const b = spar ? 1.5 : 0.8; for (const k of ['pow', 'tec', 'bal', 'sta']) gain(k, b); gain('tec', 0.8); L.push(spar ? 'You won the practice bout. Every stat rose, technique most.' : 'You lost the practice bout. You still learned from it.'); }
    else if (m.k === 'degeiko') { const b = spar ? 1.7 : 1.1; for (const k of ['pow', 'tec', 'bal', 'sta']) gain(k, b); gain('tec', 1); c.arc.resp = (c.arc.resp || 0) + 1; c.dg = (c.dg || 0) + 1;
      L.push(spar ? `You beat ${c.rival.name} in his own ring. Nobody in his stable says a word. Every stat rose.` : `${c.rival.name} put you down in front of his stablemates, then pulled you up by the arm. Every stat rose.`);
      L.push(c.rvStudy ? `While you were there you saw what he drills: defence against your ${STUDY[c.rvStudy]}.` : pick([`On the way out he says, "Same time next month." It is not a question.`, `His stablemaster watches you leave and writes something down.`])); }
    else if (m.k === 'lesson') { const k = SK.find(x => x[0] === c.plan.k), pts = used ? 2 + (stb().own ? 1 : 0) : 0; c.skp[k[0]] = (c.skp[k[0]] || 0) + pts; gain('tec', 1.2);
      if (used && c.skp[k[0]] >= k[4]) { c.sk[k[0]] = 1; L.push(`<b>Unlocked: ${k[1]}.</b> ${k[2]}. ${k[3]}`); } else L.push(`${k[1]}: ${used ? 'you landed it in the drill.' : 'you did not land it this time.'} Progress ${c.skp[k[0]]} of ${k[4]}.`); }
    else L.push('An easy morning. Your body thanks you.');
    paperWeek(m.k,a,L);
    rivalWeek(m.k,L);
    shrineWeek(m.k,L);
    fatg(morningFatigue(m)); if (hard) c.kg -= 0.3;
    if (hard) { const p = (c.inj ? 0.22 : 0.02 + Math.max(0, c.fat - 55) * 0.004) * (1 + Math.max(0, (c.age || 15) - 30) * 0.1); if (Math.random() < p) hurt(L, 'in practice'); }
    fatg(afterWork[a]);
    if (a === 'chores') { c.appr = Math.min(100, c.appr + 6); L.push('Chores done properly. The stablemaster nods.'); }
    else if (a === 'attend') {
      c.bond += c.appr > 60 ? 2 : 1; gain('tec', 0.6); c.appr = Math.min(100, c.appr + 1); L.push(`You attend ${stb().senior} all afternoon.`);
      while (c.les < LESSONS.length && c.bond >= LESSONS[c.les][0]) { const l = LESSONS[c.les++]; for (const k in l[3]) c.s[k] = Math.min(100, c.s[k] + l[3][k]); L.push(`<b>Lesson: ${l[1]}.</b> "${l[2]}"`); }
    }
    else if (a === 'fans') { c.coins += 5; c.kg += 0.8; L.push('The supporters are generous. +5 coins.'); }
    else if (a === 'mentor') { c.appr = Math.min(100, c.appr + 4); gain('tec', 0.9); juniorCoach(L); }
    else if (a === 'eat') { const k = 1.6 * (stb().m.kg || 1) * (c.home.kitchen ? 1.4 : 1) * clamp((185 - c.kg) / 60, 0.15, 1); c.kg += k; L.push(`Three bowls and a long nap. +${f1(k)} kg.`); }
    else if (a === 'rest') { heal(c.home.treat ? 2 : 1, L); L.push('A quiet afternoon off your feet.'); }
    else if (a === 'clinic') { if (!free()) c.coins -= 3; heal(2, L); L.push('The clinic works on you for an hour.'); }
    if (missesDuty(a)) { c.appr = Math.max(0, c.appr - 5); L.push('You skipped your chores. It was noticed.'); }
    heal(1, L); fatg(-nightlyRest()); { const a = c.age || 15, grow = a < 18 ? 0.8 : a < 21 ? 0.55 : a < 25 ? 0.25 : 0.05; if (c.kg < 150) c.kg += grow * (stb().m.kg ? 1.15 : 1); } c.kg = clamp(c.kg, 65, 200); c.coins += pay();
    xp(m.k === 'light' ? 3 : m.k === 'spar' ? (spar ? 14 : 9) : 8); const ev = weekEvent(); c.wk++; c.plan = null; c.pend = null; keep();
    show(`<p class="eyebrow">Week report</p><h2>${m.n}</h2>${careerScene(a==='clinic'?'clinic':a==='rest'?'lamplight':'home',[castFig('you',c.inj?'neutral':'grin'),...(['attend','mentor','chores'].includes(a)?[castFig(a==='mentor'&&c.junior?'junior':a==='chores'?'master':'senior')]:[])],192)}<div class="help">${L.map(x => `<p>${x}</p>`).join('')}${ev ? `<p class="evt">${ev.t}</p>` : ''}</div>${statBlock()}${weekButtons(ev)}`);
  }
  const EVENTS = [
    { t: () => `${stb().senior} catches you in the kitchen at midnight with a bowl of rice.`, o: ['Offer him half', 'Say it is for the cat'], f: [() => { c.bond += 2; c.kg += 0.5; return 'He laughs and sits down. Bond +2.'; }, () => { c.kg += 1; c.appr = Math.max(0, c.appr - 3); return 'There is no cat. He tells the stablemaster.'; }] },
    { t: () => 'The pot scorches on your kitchen shift.', o: ['Stay up and cook it again', 'Serve it and say nothing'], f: [() => { fatg(8); c.appr = Math.min(100, c.appr + 3); return 'Nobody ever knows. You are exhausted.'; }, () => { c.appr = Math.max(0, c.appr - 6); return 'Everybody knows.'; }], low: 1 },
    { t: () => 'Another stable visits for a joint practice session. New bodies, new tricks.', e: () => { gain('tec', 1.6); fatg(6); } },
    { t: () => 'A letter from home. Your mother has cut out every line the local paper printed about you.', e: () => { fatg(-8); } },
    { t: () => 'You catch a cold going around the stable.', e: () => { fatg(12); } },
    { t: () => `${stb().boss} watches your whole session without a word, then corrects your feet.`, e: () => { gain('bal', 1.4); c.appr = Math.min(100, c.appr + 2); } },
    { t: () => `Word comes that ${c.rival.name} is training twice a day.`, e: () => { } },
    { t: () => 'A supporter sends a crate of mandarins to the stable. They are gone in an hour.', e: () => { c.kg += 0.4; fatg(-3); } }
  ];
  function weekButtons(ev) {
    return '<div class="btns">'+(ev?.o ? ev.o.map((o,i)=>`<button data-a="c:ev${i}" class="${i?'':'primary'}">${o}</button>`).join('') :
      '<button data-a="c:hub" class="primary">Continue</button>')+'</div>';
  }
  function resumeWeekChoice() {
    const ev=EVENTS[c.ev];
    show(`<p class="eyebrow">Week report</p><h2>Back at the stable</h2>
      ${careerScene('lamplight',[castFig('you','neutral'),castFig('senior')],192)}
      <p class="lede story">${ev.t()}</p>${statBlock()}${weekButtons(ev)}`);
  }
  function weekEvent() {
    if (Math.random() > 0.4) { c.ev = null; return null; }
    let i; do { i = Math.floor(Math.random() * EVENTS.length); } while (EVENTS[i].low && sek());
    const e = EVENTS[i]; if (e.e) { e.e(); c.ev = null; return { t: e.t() }; }
    c.ev = i; return { t: e.t(), o: e.o };
  }
  function evPick(k) { const e = EVENTS[c.ev]; if (!e) return hub(); const txt = e.f[k](); c.ev = null; keep(); show(`<p class="eyebrow">Week report</p><p class="lede story">${txt}</p>${statBlock()}<div class="btns"><button data-a="c:hub" class="primary">Continue</button></div>`); }

  /* the tournament */
  function enter() {
    const D = DIV[c.rank.d];
    function mkRace(t){
      if(t.n<7)return null;
      const field=[];
      if(!(c.rival.out>0))field.push({n:c.rival.name,k:1});
      if(c.boss && !c.boss.ret && c.rank.d>=5)field.push({n:c.boss.name,k:2});
      const available=(c.world||[]).filter(e=>worldDivision(e.lv)===c.rank.d &&
        e.name!==c.name && !field.some(x=>x.n===e.name));
      while(field.length<4 && available.length){
        const e=available.splice(Math.floor(Math.random()*available.length),1)[0];
        if(!field.some(x=>x.n===e.name))field.push({n:e.name,k:0,wid:e.id});
      }
      while(field.length<4){
        const f=genFoe(lv(c.rank)+.03);
        if(!field.some(x=>x.n===f.name))field.push({n:f.name,k:0});
      }
      const lead=Math.floor(Math.random()*field.length);
      return field.map((row,k)=>{
        const wins=k===lead?t.best:Math.max(0,t.best-1-Math.floor(Math.random()*3));
        const days=Array.from({length:t.n},(_,i)=>i);
        for(let i=days.length-1;i>0;i--){
          const j=Math.floor(Math.random()*(i+1));
          [days[i],days[j]]=[days[j],days[i]];
        }
        row.L={};
        for(const day of days.slice(wins))row.L[day]=1;
        return row;
      });
    }
    c.t = { i: 0, n: D.b, w: 0, l: 0, opp: null, out: false, best: D.b === 15 ? pick([11, 12, 12, 13, 13, 13, 14, 14]) : 7, po: null, rivalAt: c.rival.out > 0 ? -1 : c.rank.d === 0 ? 0 : c.rank.d >= 5 ? D.b - 1 : Math.floor(D.b * 0.7), bossAt: c.boss && c.boss.ret ? -1 : (c.rank.d === 5 && !c.bv[0] && !c.bv[1]) || (c.rank.d === 6 && c.rank.n <= 4) ? D.b - 2 : -1 }; try { c.t.race = mkRace(c.t); } catch (e) { c.t.race = null; }
    { const t = c.t, r = Math.random(), cats = ['push', 'belt'].concat(c.sk.throw ? ['throw'] : [], c.sk.pull ? ['pull'] : [], c.sk.trip ? ['trip'] : []); t.goal = !mute && c.rank.d >= 1 ? (t.rivalAt >= 0 && r < 0.3 ? { k: 'rival' } : r < 0.6 ? { k: 'kim', c: pick(cats) } : { k: 'wins', n: t.n === 15 ? 9 : 5 }) : null; if (c.items && c.items.tonic) { c.items.tonic = 0; c.fat = 0; } }
    if (c.cup && !mute) { c.cup = 0; c.cupBack = 1; }
    if (c.sitNext && !mute) { c.sitNext = 0; const t = c.t; t.l = t.n; t.i = t.n; t.out = true; keep(); return show(`<p class="eyebrow">${bashoTxt()}</p><h2>Recovering</h2><p class="lede">You watch the tournament from a hospital bed with your leg in a brace. Every bout is a loss by default. The knee feels better than it has in years.</p><div class="btns"><button data-a="c:tour" class="primary">Continue</button></div>`); }
    keep(); tourCard();
  }
  function bossCfg(){
    const L0=lv(c.rank);
    return { shp: { belly: 1.08, chest: 1.16, leg: 1.12, tall: 1.06, brow: 2 }, sek: true, name: c.boss.name, arche: 'belt', mass: 158, skill: clamp(Math.max(L0 + 0.08, c.rank.d === 6 ? 0.93 : 0), 0.3, 0.985), str: 0.74 + 0.4 * clamp(L0 + 0.1, 0, 1), color: c.boss.color, skin: '#eebf94', trait: c.boss.trait, pref: 'r', boss: true };
  }
  function nextOpp() {
    const t = c.t, L0 = lv(c.rank); if (t.i === t.rivalAt) return rivalCfg(); if (t.i === t.bossAt) return bossCfg();
    const base = L0 > 0.86 ? 0.84 + (L0 - 0.86) * 0.4 : L0, tgt = base + rr(-0.05, 0.03) + (t.n === 15 ? (t.i / 14 - 0.5) * 0.07 : 0) + (t.w - t.l) * 0.006;
    if (!c.world || !c.world.length) return genFoe(tgt); t.met = t.met || []; const cand = c.world.filter(e => !t.met.includes(e.id) && !t.race?.some(r=>r.wid===e.id && r.n===e.name)).sort((a, b) => Math.abs(a.lv - tgt) - Math.abs(b.lv - tgt)).slice(0, 5); if (!cand.length) return genFoe(tgt); const e = pick(cand); t.met.push(e.id); return stakeOf(foeFrom(e), e);
  }
  // Draw the opponent and prize once. Resuming a saved card keeps both intact.
  function drawOpponent() {
    const t=c.t, f=nextOpp();
    if(c.rank.d===6) f.kensho=1+Math.floor(Math.random()*3)+Math.floor((c.fans||0)/120)
      +(f.rival?3:0)+(f.boss?10:0)+(c.rank.n<=0?2:0)+(c.rank.n<=-2?4:0)+(t.i>=t.n-3?2:0);
    return f;
  }
  // The preference belongs to this card. A rehearsal uses a fresh simulation
  // and never consumes the official draw, XP, injury rolls or rival promises.
  const plans={
    drive:{name:'First wave',cue:'Land two clean thrusts in rhythm',keys:['rhythm'],
      detail:'Close the gap. Tap PUSH twice with a beat between hits. Keep both hands off the belt.',
      trade:'Strength +4% · Recovery −10%',mods:{str:1.04,reg:.90}},
    belt:{name:'Inside line',cue:'Settle one inside grip',keys:['anchor'],
      detail:'Reach under his arm and wait for your inside grip to settle. Release your drive if the grip slips.',
      trade:'Technique +5% · Balance −3%',mods:{tek:1.05,bal:.97}},
    read:{name:'Second beat',cue:'Counter a miss or recover quickly',keys:['punish','recover'],
      detail:'Sidestep a shove late, then tap PUSH during his miss. A quick recovery from a setup counts too.',
      trade:'Balance +4% · Strength −4%',mods:{bal:1.04,str:.96}}
  };
  const planRanks=[[1,8,'First win'],[4,15,'Proven'],[10,25,'Signature']];
  const signatureTell={
    throw:'After a belt tug, ease off the drive before he turns.',
    pullthrow:'A quick tug can lead into a pulling throw. Take a short step back.',
    twist:'He likes one hand on the belt. Break it before he turns.',
    lift:'If he rocks you back with both grips, step sideways.',
    shove:'Watch for a shove after he raises your chin. Step off his line.',
    trip:'When he stands you up, get your feet square before the trip.',
    pull:'He wants you leaning after a thrust. Ease off before the pull.'
  };
  const planFor=t=>t?.corner && t.corner.day===t.i && t.corner.playoff===!!t.po &&
    Object.hasOwn(plans,t.corner.id)?t.corner.id:null;
  function planPlayer(id){
    const p=pcfg();
    if(id)for(const [key,m] of Object.entries(plans[id].mods))p[key]*=m;
    return p;
  }
  function planLink(){
    const id=planFor(c.t);
    return `<button class="prep-link" data-a="c:corner">Bout plan · ${id?plans[id].name:'Balanced'}<small>${id?plans[id].cue:'Scout, choose a style or rehearse'}</small></button>`;
  }
  function planRecord(id){
    const r=c.cornerBook?.[id]||{bouts:0,done:0,wins:0};
    const next=planRanks.find(([n])=>r.wins<n);
    const level=planRanks.filter(([n])=>r.wins>=n).length;
    return `<span class="corner-record">${r.bouts?r.done+'/'+r.bouts+' goals · '+r.wins+' wins with goal':'Win with this goal to earn a stamp'}</span>
      <span class="corner-ranks">${planRanks.map(([n,,rank],i)=>`<span class="${i<level?'earned':''}">${rank} · ${n}</span>`).join('')}</span>
      ${next?`<small>${r.wins?next[0]-r.wins+' more for '+next[1]+' XP':'First stamp · +8 XP'}</small>`:''}`;
  }
  function cornerBook(){
    return `<details class="bout-detail"><summary>My bout plans</summary>
      ${Object.entries(plans).map(([id,p])=>`<section class="corner-log"><b>${p.name}</b>${planRecord(id)}</section>`).join('')}
      <p class="small">Choose a plan on a tournament card. Win while meeting its goal to earn each award once.</p></details>`;
  }
  function corner(){
    const t=c.t,f=t.po||t.opp;
    if(!f)return tourCard();
    const selected=planFor(t),p=selected&&plans[selected],sig=sigOf(f).sig;
    const pick=f.study==='grab'?'drive':f.study==='thrust'?'belt':
      f.arche==='pusher'||sig==='shove'?'read':f.arche==='belt'?'drive':'belt';
    const scout=f.study==='grab'?'He has studied your belt work. Make him chase your hands.':
      f.study==='thrust'?'He expects thrusts. Take an inside grip before he sets his feet.':
      pick==='read'?'Let him start his drive. Step sideways just before he hits.':
      pick==='drive'?'Keep him outside the belt with two measured thrusts.':
      'Start low. Get your elbow underneath his before you reach.';
    const book=c.cornerBook?.[selected],last=book?.last;
    const portrait=f.rival?castFig('rival','neutral'):f.boss?castFig('boss','neutral'):opponentFigure(f);
    show(`<div class="corner"><p class="eyebrow">${t.po?'Playoff':'Bout '+(t.i+1)+' of '+t.n} · ${c.name}</p>
      <h2>In your corner</h2>
      <section class="corner-scout">${cardArt([{...portrait,label:'',x:.5}],'hall')}<b>${f.name} · ${f.mass} kg</b>
        <span>${TEMPER[temperOf(f)][0]}${sig?' · Watch for '+SIGN[sig]:''}</span>
        <p>${scout}</p></section>
      <p class="small pick-note">Coach’s pick · <b>${plans[pick].name}</b></p>
      <div class="corner-picks">${Object.entries(plans).map(([id,plan])=>`<button aria-pressed="${id===selected}" data-a="c:stance:${id}">${plan.name}</button>`).join('')}</div>
      <section class="corner-log">${p?`<strong>${p.cue}</strong>
        <p>${p.detail}</p><b>${p.trade}</b>${planRecord(selected)}
        ${last?`<small>Last outing · ${last.win?'Win':'Loss'} · ${last.done?'Goal met':'Goal missed'}</small>`:''}`:
        '<strong>Balanced</strong><p>Keep your usual attributes, or pick a plan for this bout. Meet the goal and win to earn a stamp.</p>'}</section>
      <div class="btns"><button class="primary" data-a="c:tour">Back to bout · ${p?p.name:'Balanced'}</button>
        <button data-a="c:rehearse">Rehearse with a stablemate<small>He copies ${f.name}’s style. No fatigue or rewards.</small></button>
        ${p?'<button data-a="c:stance:off">Reset to balanced</button>':''}</div>
      <p class="small">Plans apply to this manual bout only. Auto bouts use your usual attributes.</p></div>`);
  }
  function cornerBout(practice){
    const t=c.t,f=t.po||t.opp;
    if(!f||c.pend)return tourCard();
    const id=planFor(t),p=id&&plans[id];
    c.pend={type:practice?'rehearsal':t.po?'playoff':'bout',corner:id};keep();
    const o=bopt({label:t.po?'Championship playoff':rankName(c.rank)+' · '+(t.n===15?'Day ':'Bout ')+(t.i+1),
      focus:p?{name:p.name,keys:p.keys,cue:p.cue}:null});
    if(t.po)o.kensho=playoffPrize();
    if(!practice)return api.bout(planPlayer(id),f,o);
    const partner={...f,...sigOf(f),tmp:temperOf(f),name:'Training partner',rival:false,boss:false,
      color:'#276473',trait:'leaf',kensho:0};
    api.bout(planPlayer(id),partner,{...o,spar:true,rehearsal:true,drill:'_',kensho:0,label:'Rehearsal'});
  }
  function planDone(p,evidence){return p.keys.some(k=>evidence?.includes(k));}
  function rehearsalResult(win,kim,evidence){
    const id=c.pend.corner,p=id&&plans[id];
    c.pend=null;keep();
    if(!kim)return corner();
    const met=p&&planDone(p,evidence),sig=sigOf(c.t.po||c.t.opp).sig;
    show(`<p class="eyebrow">Practice · ${win?'Win':'Loss'} by ${kim}</p>
      <h2>${p?(met?'Goal met':'Try a different angle'):'Rehearsal complete'}</h2>
      <p>${p?(met?'You found the opening. Now see if it holds up in the ring.':p.detail):'Pick a plan if you want a specific goal.'}</p>
      <section class="corner-scout"><b>Watch for ${SIGN[sig]||'the opening'}</b>
      <p>${signatureTell[sig]||'Watch his shoulders as you meet.'}</p></section>
      <p class="small">Your official bout is still waiting. Your record and condition are unchanged.</p>
      <div class="btns"><button data-a="c:tour" class="primary">Return to bout</button>
      <button data-a="c:corner">Review plan</button><button data-a="c:rehearse">Rehearse again</button></div>`);
  }
  function resolvePlan(win,kim,evidence,lines){
    const id=c.pend?.corner;
    if(!kim||!id||!Object.hasOwn(plans,id)||mute)return;
    const plan=plans[id],done=planDone(plan,evidence);
    const book=c.cornerBook||(c.cornerBook={});
    const r=book[id]||(book[id]={bouts:0,done:0,wins:0});
    r.bouts++; if(done)r.done++;
    r.last={win,done};
    if(!done){lines.push(plan.name+' · Goal missed. '+plan.detail);return;}
    if(!win){lines.push(plan.name+' · Goal met. Win with it to earn a stamp.');return;}
    r.wins++;
    const award=planRanks.find(([n])=>n===r.wins);
    if(award)xp(award[1],c.t.xq=c.t.xq||[]);
    lines.push(plan.name+' · '+(award?award[2]+'! +'+award[1]+' XP.':'Goal met. '+r.wins+' wins with this plan.'));
  }
  function tourCard() {
    const t = c.t; if (!t) return hub(); if (t.po) return playoffCard(); if (t.i >= t.n) return tourEnd();
    if (!t.opp) { t.opp = drawOpponent(); keep(); } const f = t.opp, p = pcfg();
    if (t.pre !== t.i) { const F = c.fl, rn = c.rival.name, once = k => { if (F['p_' + k]) return false; F['p_' + k] = 1; return true; }; let sc = null;
      if (f.rival && c.rank.d === 0 && once('r0')) sc = ['Maezumo', 'Bout one', `The first bout of your professional life. Of course it is him.¶@rival:${rivalOrigin()} Try not to cry in front of the professionals.¶@you:You first.`];
      else if (f.rival && c.rank.d >= 5 && once('r5')) sc = ['Juryo', 'Silk belts', `${c.rival.heir?"Two pupils from opposite banks":"Two boys from one shrine meet"}, both in silk now, both paid. The crowd does not know the story yet. You both do.¶@rival:Same as always?¶@you:Same as always.`];
      else if (f.rival && t.n === 15 && t.i === t.n - 1 && t.w >= t.best - 2 && once('fin' + c.hist.length)) sc = ['Senshuraku', 'The final day', `Day fifteen. ${t.w} wins. Somewhere a man is working out who takes the cup depending on this bout. ${rn} is working out nothing at all. He is just looking at you.¶@rival:${c.rv[0] > c.rv[1] ? 'Not today. Not this one.' : 'You know how this ends.'}`];
      else if (f.boss && once('b0')) sc = ['The prodigy', c.boss.name, `He does not warm up. He stands at the edge of the ring and waits for you like a man waiting for a train.¶@boss:Do not waste my time.`];
      else if (f.boss && c.rank.n <= -2 && once('b2')) sc = ['The mountain', 'Ozeki against the summit', `Everyone in the hall has been waiting years for this bout. So have you.¶@boss:You got here. Good. Now we find out what it was for.`];
      if (sc) { t.pre = t.i; keep(); return story([sc], 'tour'); } }
    let raceLine = '';
    const raceHtml = (() => { if (!t.race || t.i === 0) return ''; const rec = r => { let l = 0; for (let i = 0; i < t.i; i++) if (r.L[i]) l++; return [t.i - l, l]; }; const rows = t.race.map(r => ({ n: r.n, k: r.k, w: rec(r)[0], l: rec(r)[1] })).concat([{ n: c.name, k: 9, w: t.w, l: t.l }]).sort((a, b) => b.w - a.w || a.l - b.l).slice(0, 5), top = rows[0].w, me = rows.find(r => r.k === 9), ldr = rows.filter(r => r.w === top), yest = t.race.filter(r => r.L[t.i - 1] && rec(r)[0] >= top - 1).map(r => r.n);
      const line = me && me.w === top ? (ldr.length === 1 ? 'You lead the race alone.' : `You share the lead with ${ldr.filter(r => r.k !== 9).map(r => r.n).join(' and ')}.`) : me && top - t.w === 1 ? `One win behind ${ldr[0].n}. One slip from him and it is level.` : me && top - t.w <= t.n - t.i ? `${top - t.w} behind ${ldr[0].n} with ${t.n - t.i} to go.` : 'The title is out of reach this time. Fight for your record.';
      raceLine = line;
      return `<p class="lbl">Title race</p><table class="fd">${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.k === 9 ? '<b>' + r.n + ' (you)</b>' : r.n + (r.k === 1 ? ' · rival' : r.k === 2 ? ' · the prodigy' : '')}</td><td>${r.w}–${r.l}</td></tr>`).join('')}</table><p class="small">${line}${yest.length ? ` ${yest[0]} lost yesterday.` : ''}</p>`; })();
    const cupLine = c.cupBack && t.i === 0 ? '<p class="small"><b>Day one.</b> After the ring-entering ceremony you carry the Emperor\'s Cup and the flag back up to the ring and hand them over. You want them back.</p>' : ''; if (c.cupBack && t.i > 0) { c.cupBack = 0; }
    show(`<p class="eyebrow">${bashoTxt()}</p><p class="small">${rankName(c.rank)} · ${t.n === 15 ? 'Day' : 'Bout'} ${t.i + 1} of ${t.n} · You ${t.w}–${t.l}</p>${cupLine}${t.n === 15 && t.i === 14 ? '<p class="small"><b>Senshuraku.</b> The last day. The hall is full to the rafters.</p>' : ''}
    ${matchBill(p, f, castFig('you', 'neutral'), f.rival ? castFig('rival', 'neutral') : f.boss ? castFig('boss', 'neutral') : opponentFigure(f))}
    ${f.arc || f.rival || f.boss ? `<p class="match-story">${f.rival ? 'Your rival' : f.boss ? 'The prodigy' : arcNames[f.arc]}${f.stake === 'kk' ? ' · one win from a winning record' : f.stake === 'mk' ? ' · fighting to avoid a losing record' : f.stake === 'title' ? ' · in the title race' : ''}</p>` : ''}
    ${f.rival?rivalCard(f):studyHint(f)}
${c.inj || c.fat > 65 ? `<div class="chips">${c.inj ? `<span class="bad">${PART[c.inj.part]} · ${c.inj.weeks} wk</span>` : ''}${c.fat > 65 ? `<span class="bad">Fatigue ${Math.round(c.fat)}</span>` : ''}</div>` : ''}
    <p class="match-stakes">${t.w === Math.floor(t.n / 2) ? 'Win today for a winning record.' : t.l === Math.floor(t.n / 2) ? 'A loss today seals a losing record.' : f.rival ? `Rivalry record · you ${c.rv[0]}–${c.rv[1]}` : f.boss ? `Against the prodigy · you ${c.bv[0]}–${c.bv[1]}` : f.rec ? `${f.name} enters at ${f.rec[0]}–${f.rec[1]}.` : STYLE[f.arche]}</p>
    <p class="small">${SCOUT[f.arche] || STYLE[f.arche]}</p>
    ${juniorRead(f)}
    <div class="btns"><button data-a="c:fight" class="primary">Step onto the ring</button>${planLink()}</div>
    ${c.shrine && c.shrine.stage === 'promise' ? `<p class="small"><b>The Fourth Final</b> · ${shrineObjective()}</p>` : ''}
    <details class="bout-detail"><summary>Form &amp; scouting</summary>
    ${t.goal ? `<p class="small"><b>Stablemaster's goal:</b> ${t.goal.k === 'rival' ? 'beat ' + c.rival.name : t.goal.k === 'wins' ? `win ${t.goal.n} of ${t.n}` : 'win a bout with ' + GOALCAT[t.goal.c]}${(t.goal.k === 'wins' ? t.w >= t.goal.n : t.goal.k === 'rival' ? t.gr === 1 : t.gk && t.gk[t.goal.c] > 0) ? ' ✓' : ''}</p>` : ''}${f.wid != null ? (() => { const e = (c.world || []).find(x => x.id === f.wid && x.name === f.name); return e && e.yw + e.yl ? `<p class="small">You have met ${e.yw + e.yl} time${e.yw + e.yl > 1 ? 's' : ''}: ${e.yw}–${e.yl}${f.age ? ` · he is ${f.age}` : ''}</p>` : f.age ? `<p class="small">First meeting · he is ${f.age}</p>` : ''; })() : ''}${tale(f)}<p class="small">${f.rival ? `<b>Your rival.</b> Head to head ${c.rv[0]}–${c.rv[1]}. ` : f.boss ? `<b>The prodigy.</b> You against him: ${c.bv[0]}–${c.bv[1]}. ` : ''}${STYLE[f.arche]}</p><p class="small"><b>${TEMPER[temperOf(f)][0]}.</b> ${TEMPER[temperOf(f)][1]}</p>${(() => { const sg = sigOf(f); return sg.sig ? `<p class="small"><b>Signature:</b> ${SIGN[sg.sig]}, faster and harder than most. <b>Blind spot:</b> he reads ${SIGN[sg.weak]} badly.</p>` : ''; })()}${f.study ? `<p class="small"><b>He has studied you.</b> He reads your ${STUDY[f.study]} better than anything else. Beat him another way.</p>` : ''}${(() => { const e = f.wid != null && (c.world || []).find(x => x.id === f.wid && x.name === f.name); return e ? profileButton(e, 'tour') : ''; })()}
    </details>${raceHtml ? `<details class="bout-detail"><summary>Title race · ${raceLine}</summary>${raceHtml}</details>` : ''}<div class="btns"><button data-a="c:auto">Auto bout<small>Let it play out on your stats</small></button><button data-a="c:autoall">Auto the rest of the tournament</button>${c.inj ? `<button data-a="c:sit">Sit this one out<small>A loss by default. No risk to the injury.</small></button><button data-a="c:wd">Withdraw from the tournament<small>Every remaining bout is a loss. Heals 2 weeks.</small></button>` : ''}<button data-a="title">Save and leave</button></div>`);
  }
  function settle(win, lines, kim) {
    const t = c.t, f = t.opp; if (win) t.w++; else t.l++; t.i++;
    const k=win && finishCategory(kim);
    if(k){
      c.kw[k]=(c.kw[k]||0)+1;
      t.gk=t.gk||{};
      t.gk[k]=(t.gk[k]||0)+1;
    }
    if (f && f.rival) recordRival(win,kim,lines); if (f && f.boss) { c.bv[win ? 0 : 1]++; t.bossRes = Math.max(t.bossRes || 0, win ? 1 : 2) === 2 && !win ? 2 : 1; if (win && c.rank.d === 6 && c.rank.n >= 1 && c.fl.byoko) t.kin = 1; }
    c.fans = Math.max(0, (c.fans || 0) + (win ? 1 + (c.rank.d >= 5 ? 1 : 0) + (f && (f.rival || f.boss) ? 3 : 0) : -0.3));
    if (f && f.wid != null) worldResult(f,win,kim,lines); if (win) grant('firstwin');
    xp((win ? 20 : 8) + (f && f.rival && win ? 15 : 0) + (f && f.boss && win ? 40 : 0), t.xq = t.xq || []);
    fatg(2);
    if (win && f && f.kensho && !t.out) { c.coins += f.kensho; lines.push(`${f.kensho} prize banner${f.kensho > 1 ? 's' : ''} on that bout: +${f.kensho} coins.`); }
    if (c.inj) { if (Math.random() < 0.18) hurt(lines, 'fighting on it'); }
    else if (!win && Math.random() < 0.015 + Math.max(0, c.fat - 60) * 0.003) hurt(lines, 'in the fall');
    t.opp = null;
  }
  function afterBout(win, kim, auto, evidence) {
    const t = c.t, f = t.opp, L = []; settle(win, L, kim);
    if(!auto)resolvePlan(win,kim,evidence,L);
    const s = c.shrine;
    if (s && s.stage === 'promise' && s.promise === 1 && s.inside < 2 && !auto && evidence && evidence.includes('inside')) {
      s.inside++; L.push('The Fourth Final · Inside grip ' + s.inside + '/2.');
    }
    if (!auto) learnFromBout(evidence,L,t.xq); c.pend = null; keep();
    if (f && f.boss) L.unshift(win ? `${f.name} looks at his own hands as if they belong to someone else. You against him: ${c.bv[0]}–${c.bv[1]}.` : `${f.name} is already walking away before you hit the clay. You against him: ${c.bv[0]}–${c.bv[1]}.`);
    checkAch(); { const al = achLine(); if (al) L.push(al); }
    show(`<p class="eyebrow">${t.n === 15 ? 'Day' : 'Bout'} ${t.i} of ${t.n}${auto ? ' · auto' : ''}</p><h1 class="${win ? 'win' : 'loss'}">${win ? 'Win' : 'Loss'}</h1>
    ${kim && KIM[kim] ? `<p class="kim"><i>${KIM[kim][0]}</i><b>${kim}</b><span>${KIM[kim][1]}</span></p>` : ''}<p class="lede">${win ? c.name + ' defeats ' + f.name : f.name + ' defeats ' + c.name} · You are ${t.w}–${t.l}</p>${L.length ? `<div class="help">${L.map(x => `<p>${x}</p>`).join('')}</div>` : ''}
    <div class="btns"><button data-a="c:tour" class="primary">${t.i >= t.n ? 'Final day is done' : 'Next'}</button></div>`);
  }
  function autoAll() { const t = c.t, L = []; let s = ''; while (t.i < t.n) { if (!t.opp) t.opp = drawOpponent(); const r = autoBout(t.opp); s += r.win ? '○' : '●'; settle(r.win, L, r.kim); } if (mute) return; keep();
    show(`<p class="eyebrow">${bashoTxt()}</p><h2>${t.w}–${t.l}</h2><p class="marks">${s}</p>${L.length ? `<div class="help">${L.map(x => `<p>${x}</p>`).join('')}</div>` : ''}<div class="btns"><button data-a="c:tour" class="primary">Continue</button></div>`); }
  function defaultOpponent(t){
    if(t.opp?.wid!=null)worldResult(t.opp,false,null,[],true);
  }
  function sit() { const t = c.t; defaultOpponent(t); t.l++; t.i++; t.opp = null; keep(); show(`<p class="eyebrow">${t.n === 15 ? 'Day' : 'Bout'} ${t.i} of ${t.n}</p><h1 class="loss">Fusenpai</h1><p class="lede">A loss by default. You watch from the dressing room with ice on your ${PART[c.inj.part].toLowerCase()}. You are ${t.w}–${t.l}.</p><div class="btns"><button data-a="c:tour" class="primary">Next</button></div>`); }
  function withdraw() { const t = c.t, L = []; defaultOpponent(t); t.l += t.n - t.i; t.i = t.n; t.opp = null; t.out = true; heal(2, L); keep(); show(`<p class="eyebrow">${bashoTxt()}</p><h2>Withdrawn</h2><p class="lede">The stablemaster files the papers. Every bout you miss goes down as a loss. You finish ${t.w}–${t.l}.</p>${L.length ? `<p class="small">${L.join(' ')}</p>` : ''}<div class="btns"><button data-a="c:tour" class="primary">Continue</button></div>`); }
  const playoffPrize=()=>c.rank.d===6?6:0;
  function playoffCard() {
    const t = c.t, f = t.po, p = pcfg();
    show(`<p class="eyebrow">${DIV[c.rank.d].name} championship</p><h2>Playoff</h2><p class="small">You and ${f.name} finished level at ${t.w}–${t.l}. One more bout decides it.</p><p class="small">Nobody leaves. The attendants sweep the ring twice and the two of you wait on opposite sides of the hall, not looking at each other. ${f.rival ? 'Of course it is him.' : 'You have watched him win all fortnight.'}</p>
    <div class="vs"><div><i style="background:${p.color}"></i><b>${c.name}</b><span>${p.mass} kg</span></div><em>vs</em><div><i style="background:${f.color}"></i><b>${f.name}</b><span>${f.mass} kg</span></div></div>
    ${f.rival?rivalCard(f):studyHint(f)}
    <div class="btns"><button data-a="c:pfight" class="primary">Step onto the ring</button>${planLink()}<button data-a="c:pauto">Auto bout</button></div>`);
  }
  function drawPlayoff(t){
    const leader=t.race?.find(row=>Object.keys(row.L).length===t.n-t.best);
    if(leader?.k===1 && !(c.rival.out>0))return rivalCfg();
    if(leader?.k===2 && c.boss && !c.boss.ret)return bossCfg();
    if(leader?.wid!=null){
      const e=c.world?.find(x=>x.id===leader.wid && x.name===leader.n);
      if(e)return foeFrom(e);
    }
    // Legacy brackets may only have a name. Don't guess a roster identity.
    if(!leader && !(c.rival.out>0) && Math.random()<.5)return rivalCfg();
    const f=t.w>=12 && c.rank.d===6?foe(11+Math.floor(Math.random()*4)):genFoe(lv(c.rank)+.05);
    if(leader?.k===0)f.name=leader.n;
    return f;
  }
  function tourEnd() {
    const t = c.t, d = c.rank.d;
    if (t.yu == null) {
      t.yu = 0;
      if (d >= 1 && !t.out) {
        const short=t.n===7;
        if(t.w===t.best && (!short || d===2 || Math.random()<.35)){
          t.po=drawPlayoff(t); keep(); return playoffCard();
        }
        if(t.w>=t.best)t.yu=1;
        else if(!short && t.w===t.best-1)t.yu=2;
      }
    }
    wrap();
  }
  function autoPlayoff() { const r=autoBout(c.t.po); return playoffDone(r.win,r.kim); }
  function playoffDone(win,kim) {
    const t=c.t, lines=[];
    if(t.po?.rival){ recordRival(win,kim,lines,true); t.poRival=win?1:2; t.poNotes=lines; }
    else if(t.po?.boss)c.bv[win?0:1]++;
    else if(t.po?.wid!=null)worldResult(t.po,win,kim,lines);
    if(!t.poRival && lines.length)(t.xq ||= []).push(['Playoff',t.po.name,lines.join('¶')]);
    if(win && playoffPrize()){
      c.coins+=playoffPrize();
      (t.xq ||= []).push(['Playoff','Prize envelopes','Six sponsors backed the deciding bout. +6 coins.']);
    }
    t.po=null; t.yu=win?1:2; c.pend=null; fatg(2); keep(); wrap();
  }
  function wrap() {
    const t = c.t, old = c.rank, d = old.d, q = [], st = stb();
    const h = { y: c.year, b: c.bi, d: old.d, n: old.n, w: t.w, l: t.l, yu: t.yu }; c.hist.push(h);
    paperEdition(h,q);
    const wasKad = c.fl.kadoban, nr = banzuke(old, t.w, t.l); c.rank = { d: nr.d, n: nr.n };
    const prize = t.yu === 1 ? (d < 5 ? 10 : d === 5 ? 25 : 60) : 0; c.coins += prize;
    if (t.yu === 1) { S().unl = S().unl || {}; S().unl.cup = 1; grant('yusho'); if (d === 6) grant('topcup'); }
    if (t.w > t.l) grant('kk'); if (t.n === 7 && t.w === 7) grant('allin'); if (t.n === 15 && t.w === 15) grant('zensho');
    if (t.yu === 1 && d === 6) { c.cup = 1;
      q.push(['Senshuraku', 'The last day', `${t.w}–${t.l}. The final bout is over and nobody has left. The hall stands for the anthem and you stand in the middle of it in your mawashi, still breathing hard.`]);
      q.push(['Champion', "The Emperor's Cup", `The chairman of the association carries it to the ring himself: silver, over a metre tall, close to thirty kilos. He reads the certificate. You take the cup in both arms and for one bad second you think you will drop it. +${prize} coins.`]);
      q.push(['Champion', 'The flag and the long line', `The championship flag comes next, then cup after cup from people you have never met. It takes most of an hour. Your arms shake. Your stablemaster stands at the foot of the ring and does not blink once.`]);
      q.push(['Champion', 'The parade', `They sit you in an open car with the flag held beside you, and the street outside the hall is full. Back at the stable someone puts a red sea bream in your hands for the photograph. It is bigger than your head. Your stablemaster pours the sake himself.`]);
    } else if (t.yu === 1) { q.push(['Senshuraku', 'Called to the ring', `When the last bout of the day is done they call the division champions up one at a time, lowest first. You wait at the foot of the ring in a borrowed kimono with your hands shaking.`]); q.push(['Champion', `${DIV[d].name} championship`, `${t.w}–${t.l}. Your name is read out to a half-empty hall on the last day. You walk up alone, bow, and take the certificate in both hands. It sounds very good. +${prize} coins.`]); }
    else if (t.yu === 2) q.push(['So close', 'Runner-up', `${t.w}–${t.l}, one step short of the championship. ${st.boss}: "Remember how this feels."`]);
    const up = nr.d > d || (nr.d === d && nr.n < old.n), same = nr.d === d && nr.n === old.n;
    if (d === 0) q.push(['Chapter 1', 'The Bottom Rung', `${t.w} win${t.w === 1 ? '' : 's'} in maezumo. When the next ranking sheet is brushed your name is there at the very bottom: ${rankName(c.rank)}.`]);
    if (c.hist.length % 6 === 0) { c.age++; const a = c.age; let note = '';
      if (a <= 19) { const g = a <= 16 ? rr(3, 5) : a === 17 ? rr(2, 3.5) : a === 18 ? rr(1, 2.5) : rr(0.5, 1.5); c.cm = Math.round((c.cm + g) * 10) / 10; note = `You have grown again: ${Math.round(c.cm)} cm. The stable has stopped buying you new robes and started letting out the old ones.`; }
      else if (a >= 31) { for (const k of ['pow', 'sta', 'bal']) c.s[k] = Math.max(10, c.s[k] - 1.5); note = `The mornings are harder than they were. Power, stamina and balance slip a little every year now. Technique does not.`; }
      else note = a === 20 ? 'Twenty. You are not the youngest in the room any more.' : a === 25 ? 'Twenty-five. The body is as strong as it will ever be.' : '';
      if (note && !mute) q.push(['Another year', `${a} years old`, `${note}¶${Math.round(c.cm)} cm · ${Math.round(c.kg)} kg.`]); }
    c.chap++; { const a = c.arc; a.slump = t.w < t.l ? a.slump + 1 : 0; a.hot = t.w >= Math.ceil(t.n * 0.75) ? a.hot + 1 : 0; }
    const chT = t.yu === 1 ? pick(['The Roar', 'Top of the Mountain']) : t.out ? 'Broken' : t.w === t.n ? 'Unstoppable' : t.w >= Math.ceil(t.n * 0.75) ? pick(['Rising Dragon', 'On Fire']) : t.w > t.l ? pick(['One Step Higher', 'Forward', 'Grinding']) : t.w === t.l ? 'On the Edge' : c.arc.slump >= 2 ? 'The Wall' : pick(['Mud', 'A Bitter Bowl']);
    if (d !== 0) q.unshift([`Chapter ${c.chap} · ${t.w}–${t.l}`, chT, `${BASHO[c.bi][0]} tournament, ${BASHO[c.bi][2]}. ${rankName(old)}.`]);
    if (d !== 0) q.push([`${t.w}–${t.l}`, up ? 'Moving up' : same ? 'Holding your rank' : 'Moving down', `${t.w > t.l ? 'A winning record.' : t.out ? 'You withdrew, and the missed bouts count as losses.' : t.w === t.l ? 'Dead level.' : 'A losing record.'} New rank: <b>${rankName(c.rank)}</b>${same ? '' : ` (was ${rankName(old)})`}.`]);
    const first = k => { if (c.fl.seen[k]) return false; c.fl.seen[k] = 1; return true; };
    if (nr.d > d) {
      if (nr.d === 2 && first('jd')) q.push(['Promotion', 'Jonidan', 'The second division, and the biggest. Around two hundred men, most of them older than you. You still wear wooden sandals in every weather, and you still get every chore going.']);
      if (nr.d === 3 && first('sd')) q.push(['Promotion', 'Sandanme', `The third division. You are allowed an overcoat over your cotton robe now, and you can finally put away the wooden sandals. ${st.senior} pretends not to be proud.`]);
      if (nr.d === 4 && first('ms')) q.push(['Promotion', 'Makushita', 'The last unpaid division. One hundred and twenty men, and only a handful go up each time. A perfect 7–0 from the top thirty guarantees promotion. Everyone here can wrestle.']);
      if (nr.d === 5 && first('jr')) q.push(['Promotion', 'Juryo: sekitori', `They say the step from Makushita to Juryo is like going from hell to heaven. You are a salaried professional now. You fight all fifteen days. Your hair goes up in the ōichō topknot that only sekitori wear. And the chores are over: the juniors wait on you.`], ['Stable life', 'Your apron', `A supporters' group presents you with a ceremonial apron for the ring-entering ceremony. Only the top two divisions wear one. You can choose its colour, emblem and fringe under Your wrestler.`], ['Stable life', 'The other side', `${st.senior} bows when you come down to practice. It is strange for both of you. In the afternoons you can meet supporters or coach the recruits.`]);
      if (nr.d === 6 && first('mk')) q.push(['Promotion', 'Makuuchi', 'The top division. Forty-two men. The hall is loud when you walk out. Above the rank-and-file maegashira sit the champions: komusubi, sekiwake, ozeki, yokozuna.']);
    } else if (nr.d < d) q.push(['Demotion', DIV[nr.d].name, d === 5 ? 'Back to Makushita. The salary stops, and the chores start again. Nobody says anything at breakfast.' : 'You drop a division. The only way out is back through the practice ring.']);
    if (d === 6 || nr.d === 6) {
      if (nr.n === 0 && old.n !== 0 && first('k')) q.push(['Promotion', 'Komusubi', 'The first of the champion ranks. From here every opponent is one of the best in the country, every day.']);
      if (nr.n === -1 && old.n === 0 && first('s')) q.push(['Promotion', 'Sekiwake', 'One step below ozeki. To go further, a winning record is not enough: you need about 33 wins across three tournaments up here, with ten or more in the last.']);
      if (nr.n === -2 && old.n !== -2) q.push(nr.back ? ['Restored', 'Ozeki again', 'Ten wins as sekiwake, and the rank is yours again.'] : ['Promotion', 'Ozeki', `The promotion is announced and ${st.boss} cannot stop smiling. An ozeki cannot be demoted for one bad tournament, but two losing records in a row and the rank is gone.`]);
      if (old.n === -2 && nr.n === -2 && c.fl.kadoban && !wasKad) q.push(['Warning', 'Kadoban', 'A losing record as ozeki. You keep the rank, but you are on notice: a winning record next time clears it, another losing record sends you down to sekiwake.']);
      if (old.n === -2 && nr.n === -1) q.push(['Demotion', 'Sekiwake', 'Two losing records in a row. The rank is gone. Win ten or more next tournament and you get it straight back.']);
      if (nr.n === -3 && old.n !== -3) q.push(['The top', 'Yokozuna', `The council recommends you and the board agrees. ${capS(st.senior)} cries openly. A yokozuna can never be demoted. He is simply expected to win, or to retire.`], ['Yokozuna ' + c.name, c.rival.heir?'From the ring across the river':'From the dirt ring behind the shrine', `${c.hist.length} tournaments. ${c.hist.reduce((a, x) => a + x.w, 0)} wins. You are the grand champion. The story is told, but the ring is still there: keep going for as long as you like.`]);
    }
    { const rv = c.rival, rn = rv.name, lead = c.rv[0] - c.rv[1], F = c.fl, A = c.arc, warm = A.resp > 0, once = k => { if (F['r' + k]) return false; F['r' + k] = 1; return true; }, bn = c.boss.name;
      if (t.bossRes === 1 && once('bw')) q.push(['The prodigy', 'A crack in the mountain', `${bn} had not lost to anyone below ozeki in two years. The hall does not cheer at first. It makes a sound like breath going in.¶@boss:...Again. Next tournament. Do not get hurt before then.¶@master:Did he just ask you for a rematch? He has never asked anyone for anything.`]);
      else if (t.bossRes === 2 && once('bl')) q.push(['The prodigy', 'The gap', `It is over before you understand it started. ${bn} bows, exactly as deep as the rules require.¶@boss:You lean on your left foot before you move. Fix it.¶He was not being kind. He was bored.`]);
      if (t.poRival) q.push(['The rival', 'A playoff, of course', (t.poRival === 1 ? `Of everyone in the division it had to be ${rn} across the ring for the championship. You beat him with the whole hall watching.¶@rival:${warm ? 'Good. Now I know exactly how far I have to go.' : 'Do not smile at me. I will take it back.'}` : `Of everyone in the division it had to be ${rn}. He takes the championship off you in the playoff.¶@rival:I’m keeping this one.¶For once it is not a joke.`)+(t.poNotes?'¶'+t.poNotes.join('¶'):'')]);
      if (d === 0 && c.rv[0]+c.rv[1]>0 && once('first')) q.push(['The rival', 'Bout one', c.rv[0] > 0 ? `Your first professional win is over ${rn}.¶@rival:Beginner's luck. I slipped. The clay was wet. Stop smiling.` : `Your first professional bout is a loss to ${rn}. He has underlined his name above yours on the ranking sheet and posted you a copy.¶@rival:Frame it.`]);
      if (c.rv[1] >= 1 && d >= 1 && once('lossch')) q.push({ ch: 'firstloss', e: 'That night', h: 'He beat you', t: `You cannot sleep. ${rn}'s face is on the ceiling every time you close your eyes.`, o: ['Train alone at the pole', `Ask ${stb().senior} what went wrong`, 'Eat, sleep, let it go'] });
      if (nr.d >= 3 && once('boss')) q.push(['A new name', bn, `Everyone in the dressing room is talking about one man. ${bn}. Your age. Already in the paid ranks, and he has not lost in two tournaments. They call him the prodigy.¶@senior:Do not look at him yet. Look at the man in front of you.¶You look at him anyway. He looks straight through you.`]);
      if (nr.d === 5 && d === 4 && once('inv')) q.push({ ch: 'invite', e: 'The prodigy', h: 'An invitation', t: `A junior from ${bn}'s stable brings a note. One line, no greeting.¶@boss:Come and train. I want to see what the fuss is about.¶@master:You train here. In my ring. You are not his practice dummy.`, o: ['Go anyway', 'Refuse him'] });
      if (rv.out > 0) { rv.out--; if (rv.out === 0) q.push(['The rival', 'He is back', `${rn} is on the ranking sheet again, leaner, strapped at the knee.¶@rival:${rv.visit==null ? 'I kept the tape on my knee. The rest is ready.' : rv.visit ? 'Those mandarins were sour. I am going to throw you out of the ring for that.' : 'You did not come. Good. I hate owing people.'}`]); }
      else if (nr.d >= 4 && !F.rinj && Math.random() < 0.35) { F.rinj = 1; rv.out = 2; q.push({ ch: 'visit', e: 'The rival', h: 'Bad news', t: `${rn} goes down badly in practice and is carried out on a board. Two tournaments at least. You expected to feel pleased.¶You do not.`, o: ['Go and see him', 'Send nothing. Train.'] }); }
      else if (nr.d > d && nr.d >= 2 && once('p' + nr.d)) q.push(['The rival', rn, lead >= 0 ? `${rn} is promoted the same day, one rank below you.¶@rival:Enjoy the view. I am right behind it.` : `${rn} got to ${DIV[nr.d].name} a tournament before you.¶@rival:Saved you a spot. Near the bottom.`]);
      else if (nr.n === -2 && old.n !== -2 && nr.d === 6 && once('oz')) q.push(['The rival', 'Two ozeki', `${rn} makes ozeki within the year. ${rv.heir?"Two pupils from opposite banks":"Two boys from one shrine meet"}, one rank from the top, and ${bn} sitting above you both.¶@rival:${warm ? 'One of us is going to pull him down off that mountain. I do not even mind if it is you. Much.' : 'Stay out of my way. He is mine.'}`]);
      else if (nr.n === -3 && old.n !== -3 && nr.d === 6 && once('yk')) q.push(['The rival', rv.heir?'Across the river':'The dirt ring', `${rn} is waiting outside the stable that evening, alone.¶@rival:${warm ? 'Took you long enough.' : 'I hate that it was you.'}¶He bows, properly, all the way down.¶@rival:Now I have someone worth chasing. Head to head, ${c.rv[1]}–${c.rv[0]}. I am counting.`], ...(c.bv[0] > 0 ? [['The prodigy', 'The era changes', `@boss:I was alone up here for a long time. It was very quiet.¶@boss:...It is better now.`]] : []));
      else if (lead !== 0 && Math.sign(lead) !== (F.rlead || 0) && c.rv[0] + c.rv[1] >= 3) { F.rlead = Math.sign(lead); q.push(['The rival', 'Head to head', lead > 0 ? `You lead ${rn} now: ${c.rv[0]}–${c.rv[1]}. Word is he has stopped going home on his days off.` : `${rn} has the lead: ${c.rv[1]}–${c.rv[0]}.¶@rival:I wrote it on my wall. In ink.`]); }
      else if (d >= 1 && Math.random() < 0.18) q.push(['The rival', rn, pick([`A reporter asks ${rn} about you.¶@rival:Who?¶He knows exactly who.`, `${rn} bows to you in the corridor, very slightly. Head to head it is ${c.rv[0]}–${c.rv[1]}.`, `Somebody leaves the sports page on your bed with ${rn}'s photograph circled. You suspect ${rn}.`])]);
      if (nr.d === 5 && d === 4 && once('sal')) q.push({ ch: 'salary', e: 'First salary', h: 'Real money', t: `For the first time in your life somebody hands you an envelope with your name on it for doing sumo.`, o: ['Send it home', 'Feed the whole stable', 'Save it'] });
      if (c.bi === 5 && once('ny')) q.push({ ch: 'newyear', e: 'New Year', h: 'The stable shuts for three days', t: `The last tournament of the year is done. There is a party tonight.`, o: ['Go to the party', 'Train alone'] });
      if (nr.d === 6 && d === 5 && once('mom')) q.push({ ch: 'mother', e: 'The top division', h: 'Somebody in the crowd', t: `@senior:Your mother wrote to the stable. She has a ticket for your first day. She said not to tell you.¶@senior:So I am telling you.`, o: ['Look for her', 'Do not look'] });
      rivalChapter(q);
      juniorChapter(q);
      if (nr.d >= 5 && c.year >= 2 && stb().senior !== 'the stablemaster' && once('bye')) { c.s.bal = Math.min(100, c.s.bal + 2); c.s.tec = Math.min(100, c.s.tec + 2); q.push(['Farewell', `${capS(stb().senior)} retires`, `His knees have been finished for a year and everybody knew it except him.¶@senior:Fifteen years and I never got where you are standing now. Do not waste it.¶He leaves his practice belt folded on your bedding. You never see him put it there.¶Balance +2. Technique +2.`]); }
      if (t.goal) { const G = t.goal, ok = G.k === 'wins' ? t.w >= G.n : G.k === 'rival' ? t.gr === 1 : (t.gk && t.gk[G.c] > 0); if (ok) { c.coins += 5; c.appr = Math.min(100, c.appr + 6); q.push(['Goal met', 'The stablemaster nods', `@master:${G.k === 'rival' ? 'You beat him. Good. Do it again.' : G.k === 'wins' ? 'That is what I asked for. Next time I ask for more.' : 'So you can do it when you try.'}¶+5 coins. XP +40.`]); xp(40, q); } else { c.appr = Math.max(0, c.appr - 3); q.push(['The stablemaster', 'Goal missed', `@master:${G.k === 'rival' ? 'He is in your head. Get him out.' : 'I asked for one thing.'}`]); } }
      // the top division's special prizes and gold stars
      if (d === 6 && old.n >= -1 && t.w > t.l && !t.out) { const firstMk = c.hist.filter(x => x.d === 6).length === 1, cats = Object.keys(t.gk || {}).filter(k => t.gk[k] > 0).length, got = [];
        if (t.bossRes === 1 || t.yu === 1) got.push(['op', 'Outstanding Performance prize', t.bossRes === 1 ? `for beating ${bn}` : 'for the championship']);
        if (t.w >= 11 || (firstMk && t.w >= 10)) got.push(['fs', 'Fighting Spirit prize', firstMk ? 'for double figures in your first top-division tournament' : `for ${t.w} wins`]);
        if (t.w >= 10 && cats >= 3) got.push(['te', 'Technique prize', `for winning ${cats} different ways`]);
        if (got.length) { for (const x of got) { c.prz[x[0]]++; c.coins += 15; } grant('sansho'); if (c.prz.op && c.prz.fs && c.prz.te) grant('triple'); q.push(['Special prize', got.length > 1 ? `${got.length} special prizes` : got[0][1], `On the last day the committee reads out the special prizes. Not every tournament has one, and only the top division below ozeki can win them.¶${got.map(x => `<b>${x[1]}</b>, ${x[2]}.`).join('¶')}¶+${15 * got.length} coins.`]); xp(40 * got.length, q); } }
      if (t.kin) { c.kin++; S().unl = S().unl || {}; S().unl.gold = 1; grant('kinboshi'); q.push(['Gold star', 'Kinboshi', `A maegashira beating the yokozuna. They mark it with a gold star, and it pays you a little extra every tournament for the rest of your career as a sekitori.¶@boss:...¶He says nothing at all. He does not need to.¶Gold stars: ${c.kin}.`]); }
      if (nr.d >= 5 && c.kin) c.coins += 2 * c.kin;
      if (nr.d === 6 && d === 5 && !F.byoko) { F.byoko = 1; q.push(['The prodigy', `Yokozuna ${bn}`, `${bn} was promoted to yokozuna while you were climbing. Beat him as a maegashira and you earn a gold star.¶@boss:Come up here and try.`]); }
      if (c.bv[0] >= 3 && c.rank.n <= -2 && !c.boss.ret && once('bret')) { c.boss.ret = 1; q.push(['The prodigy', 'The mountain steps down', `${bn} announces his retirement at twenty-nine. Bad knees, the papers say. He visits your stable the night before the ceremony.¶@boss:Three times. Nobody else ever did it twice.¶@boss:Keep the summit warm.`]); }
      if (nr.d === 4 && d < 4 && once('joint')) q.push({ ch: 'joint', e: 'Joint practice', h: `${rn}'s stable visits`, t: `His stable comes for a joint session. He throws you three times in a row, each time with something new.¶@rival:You stopped improving. I did not.`, o: ['Ask how he did it', 'Ask for one more round'] });
      if (nr.d === 5 && d < 5 && once('promise')) { F.promise = 1; q.push(['The rival', 'A promise', `@rival:Once we’re both in the top division, you buy dinner. The good place. Not the stable pot.¶@you:Deal.`]); }
      if (nr.d === 6 && d < 6 && F.promise === 1) {
        F.promise = 2;
        q.push({ ch:'dinner', e:'The rival', h:'A table for two',
          t: 'Your phone rings before the ink on the ranking sheet dries.¶@rival:Remember dinner? I can be there in ten minutes.¶' +
            (c.shrine && c.shrine.stage === 'done' ? 'An old photograph lights up the screen. The two of you with the school captains, squinting into the sun.' : 'He has sent you directions to a restaurant on the other side of town.'),
          o:['Treat him · Up to 4 coins, respect +2', 'Cook for the stable together · Fatigue −8, approval +4'] });
      }
      if (nr.d === 6 && nr.n <= 0 && old.n > 0 && once('tv')) q.push({ ch: 'interview', e: 'On television', h: 'The question', t: `A national broadcaster puts a microphone in front of you.¶"Everybody wants to know about you and ${rn}. What is he to you?"`, o: ['Praise him', 'Call him out'] });
      { const na = actOf(nr); if (c.act == null) c.act = actOf(old); if (na > c.act) { c.act = na; const A2 = ACTS[na]; q.push([A2[0], A2[1], A2[2]]); } }
      if (nr.d >= 5) grant('juryo'); if (nr.d >= 5 && c.stable === 'own') grant('pupil'); if (nr.d === 6) grant('makuuchi'); if (nr.d === 6 && nr.n <= -2) grant('ozeki'); if (nr.d === 6 && nr.n === -3) { grant('yokozuna'); S().unl = S().unl || {}; S().unl.rope = 1; }
      if (nr.d >= 3 && c.bi % 2 === 1 && Math.random() < 0.55) q.push({ ch: 'tour', e: 'The regional tour', h: 'Between tournaments', t: `The association sends wrestlers out on tour between tournaments: exhibition bouts, demonstrations, towns that never see sumo up close.¶@master:You can go, or you can rest. Your choice.`, o: ['Wrestle every town', 'Teach children\'s sumo', 'Stay behind and rest'] });
      if (c.chronicQ) { c.chronicQ = 0; q.push({ ch: 'surgery', e: 'The knee', h: 'It is not getting better', t: `The doctor holds up your scan and shakes his head.¶@master:It will not heal on its own. Surgery now and you miss a tournament. Or tape it and live with it.`, o: ['Have the surgery', 'Tape it and fight'] }); }
      if (lead >= 5 && nr.d >= 4 && once('rslump')) q.push({ ch: 'rslump', e: 'The rival', h: `${rn} is falling`, t: `${rn} has lost his way. Loss after loss, and the papers have started using the word "finished".`, o: ['Tell him what you see', 'Say nothing'] });
      if (nr.d === 6 && c.bv[0] + c.bv[1] >= 1 && once('rboss')) q.push({ ch: 'rboss', e: 'The rival', h: 'A visitor at the other stable', t: `Word gets round: ${rn} has been training with ${bn}. Every morning, for a month.¶@rival:I go where the best sumo is. Do not take it personally.`, o: ['Train harder alone', 'Ask him what he learned'] });
      if (A.slump === 2 && once('slump' + c.year)) q.push({ ch: 'slump', e: 'The slump', h: 'Two losing records', t: `Nothing works. Your feet are a half-beat late and everyone can see it.¶@master:Well? What are you going to do about it?`, o: ['Back to basics', 'Tear it up and learn something new', 'Go home for a week'] });
      if (A.hot === 2 && once('hot' + c.year)) q.push({ ch: 'hype', e: 'The spotlight', h: 'Everybody wants a piece', t: `Two big tournaments in a row. There are reporters at the gate, a supporter wants to take you to dinner, and somebody has printed your face on a towel.`, o: ['Enjoy it', 'Lock the door and train'] });
      const ep = epithet(); if (ep && F.epi !== ep) { F.epi = ep; q.push(['The papers', `“${EPI[ep]}”`, `The sports pages have a name for you now: ${c.name}, ${EPI[ep]}. It comes from the way you win.¶@rival:${EPI[ep]}? I have seen you trip over a bucket.`]); }
      xp(t.yu === 1 ? 100 : 0, q); xp(nr.d > d ? 50 : 0, q); if (t.xq) for (const e of t.xq) q.push(e); }
    shrineTournament(t, q);
    if (c.world) worldTick(q); checkAch(); { const al = achLine(); if (al) q.push(['Achievement', 'Unlocked', al]); }
    c.t = null; c.wk = 1; c.bi++; if (c.bi > 5) { c.bi = 0; c.year++; } fatg(-20); { const L = []; heal(1, L); }
    c.last = `${t.w}–${t.l} → ${rankName(c.rank)}`;
    if (!mute && dj() && dj().bench.length) { const me = c, news = []; for (const w of dj().bench) { benchCycle(w); w.year = me.year; w.bi = me.bi; w.wk = 1; me.coins += w.coins; w.coins = 0; news.push(`<b>${w.name}</b> ${w.last}`); } c = me; q.push(['Stable news', 'Your other wrestlers', news.join('<br>')]); }
    story(q, 'hub');
  }
  function benchCycle(w) {
    const me = c; c = w; mute = true;
    try {
      for (let i = 0; i < 4; i++) { c.wk = i + 1; const need = c.fat > 60 || c.inj; c.plan = { m: need ? 'light' : pick(['teppo', 'belt', 'feet', 'push']), a: need ? 'rest' : sek() ? 'mentor' : pick(['chores', 'attend', 'eat']) }; doWeek(null); if (c.ev != null) { EVENTS[c.ev].f[0](); c.ev = null; } }
      c.wk = 5; enter(); autoAll(); tourEnd(); if (c.t && c.t.po) autoPlayoff();
    } finally { mute = false; c = me; }
  }

  /* home, retirement and your own stable */
  function gear() {
    c.items = c.items || {};
    show(`<p class="eyebrow">${c.coins} coins</p><h2>Gear</h2><div class="btns">${ITEMS.map(h => c.items[h[0]] ? `<button disabled>${h[1]} · owned<small>${h[3]}</small></button>` : `<button ${c.coins >= h[2] ? `data-a="c:gear:${h[0]}"` : 'disabled'}>${h[1]} · ${h[2]} coins<small>${h[3]}</small></button>`).join('')}<button data-a="c:hub" class="primary">Back</button></div>`);
  }
  function home() {
    const ok = k => k === 'apt' ? sek() : k === 'share' ? c.rank.d === 6 : !!c.home.apt, why = k => k === 'apt' ? 'Sekitori only' : k === 'share' ? 'Top division only' : 'Needs the apartment';
    show(`<p class="eyebrow">${c.coins} coins</p><h2>Home and savings</h2><div class="btns">${HOME.map(h => c.home[h[0]] ? `<button disabled>${h[1]} · owned<small>${h[3]}</small></button>` : `<button ${ok(h[0]) && c.coins >= h[2] ? `data-a="c:buy:${h[0]}"` : 'disabled'}>${h[1]} · ${h[2]} coins<small>${h[3]}${ok(h[0]) ? '' : '<br>' + why(h[0])}</small></button>`).join('')}<button data-a="c:hub" class="primary">Back</button></div><p class="small">The apartment rule, prices and coins are this game's own. Stables really are owned by elders.</p>`);
  }
  function retireAsk() {
    if (!c.home.share) return show(`<h2>Not yet</h2><p class="lede">To stay in sumo and open a stable you need an elder share. Buy one under Home and savings.</p><div class="btns"><button data-a="c:hub" class="primary">Back</button></div>`);
    show(`<h2>Retire as yokozuna?</h2><p class="lede">${c.name} leaves the ring for good. You open ${c.name} stable, take your savings with you, and start raising wrestlers of your own.</p><div class="btns"><button data-a="c:retire2">Yes, retire</button><button data-a="c:hub" class="primary">Not yet</button></div>`);
  }
  function found() {
    const yu = c.hist.filter(h => h.yu === 1).length;
    S().dojo = { master: { name: c.name, s: c.s, basho: c.hist.length, yu, wins: c.hist.reduce((a, h) => a + h.w, 0) }, name: c.name, color: stb().color, fac: {}, home: c.home, bench: [], year: c.year, bi: c.bi, coins: c.coins, pros: null, gen: 0, rival: c.rival, rv: c.rv }; grant('dojo');
    if (c.shrine && c.shrine.stage === 'done') S().dojo.legacy = c.shrine.legacy;
    const farewell = (c.rival.pact?.stage==='done' ? (c.rival.pact.choice ? 'He brings a framed copy of the Sunday edition. ' : 'He slips your notebook into your sleeve. The last page is still blank. ') : '') + (c.arc.resp > 0 ? 'He smooths the loose hair down with his palm, the way a big brother might.' : 'He holds the scissors for a long time. “Now who am I supposed to beat?”');
    if (c.junior?.legacy!=null) dj().junior={legacy:c.junior.legacy};
    const gift=dj().junior ? '<p class="small">'+juniorGift(dj().junior)+'</p>' : '';
    const legacyLine = gift + (dj().legacy == null ? '' : '<p class="small"><b>' + legacies[dj().legacy].name + '</b> · ' + legacies[dj().legacy].effect + '</p>');
    c = null; S().career = null; api.store();
    show(`<div class="manga">${shrinePrint(5)}<p class="chap">Retirement · ${dj().master.basho} tournaments</p><h2 class="mtitle">The last cut</h2><p class="nar">${dj().rival.name} takes a small snip from your topknot. ${farewell} Your stablemaster makes the last cut.</p><p class="nar">On a quiet street a month later, you hang a new sign. <b>${dj().name} stable.</b> The ring is ready. The dormitory is empty.</p></div>${legacyLine}<div class="btns"><button data-a="c:pros" class="primary">Go scouting</button></div>`);
  }
  function prospects() {
    const D = dj(); if (!D.pros) { D.pros = []; while (D.pros.length < (D.junior?.legacy===1?4:3)) { const b = Math.floor(Math.random() * BUILDS.length); if (!D.pros.some(x => x.b === b)) D.pros.push({ name: genName(), b }); } api.store(); }
    const cost = c ? 30 : 0, coins = c ? c.coins : D.coins;
    show(`<p class="eyebrow">${D.name} stable · scouting</p><h2>${D.pros.length===4?'Four':'Three'} boys, one bed</h2><p class="small">${D.junior?juniorGift(D.junior)+' ':''}Each starts unranked in maezumo and trains in your stable. They inherit a little of what you knew.${cost ? ` Scouting costs ${cost} coins. You have ${coins}.` : ''}</p><div class="btns">${D.pros.map((x, i) => `<button ${coins >= cost ? `data-a="c:pr${i}"` : 'disabled'}>${x.name}<small>${BUILDS[x.b][0]}</small></button>`).join('')}${c ? '<button data-a="c:dojo" class="primary">Back</button>' : ''}</div>`);
  }
  function recruit(i) {
    const D = dj(), x = D.pros[i]; if (!x) return prospects(); const st0 = c ? null : 1, me = c;
    const prev = c; c = { stable: 'own' }; const w = fresh(x.name, 'own', own()); c = prev;
    for (const k in D.master.s) w.s[k] += Math.round(D.master.s[k] * 0.08); const b = BUILDS[x.b][1]; for (const k in b) { if (k === 'kg') w.kg += b.kg; else w.s[k] += b[k]; }
    if(D.junior?.legacy===0) w.s.bal=Math.min(100,w.s.bal+3);
    w.wk = 1; D.pros = null; D.gen++; if (D.rival) w.rival = { name: genName(), arche: D.rival.arche, color: D.rival.color, trait: pick(TRAITS), stable: D.rival.stable, heir: D.rival.name };
    if (me) { me.coins -= 30; w.year = me.year; w.bi = me.bi; w.coins = 0; D.bench.push(w); keep(); return stable(); }
    w.year = D.year; w.bi = D.bi; w.coins = D.coins; D.coins = 0; c = w;
    story([['A new face', w.name, `He arrives with one bag, the way you did. ${BUILDS[x.b][0]}. You give him the name ${w.name} and show him where the brooms are kept.`], ...(w.rival && w.rival.heir ? [['The rival', 'Next generation', `${w.rival.heir} retired the same year you did and opened a stable across the river. His first recruit is a boy called ${w.rival.name}. Naturally the two of them are drawn together in maezumo.`]] : []), ['Your stable', 'Raising a wrestler', `You play as ${w.name} now. The coins are the stable's. His lessons go faster with a yokozuna teaching, and what the stable earns can buy a better ring, a kitchen, and room for more wrestlers.`]], 'hub');
  }
  function stable() {
    const D = dj(), canSw = c.wk === 1 && !c.t, cap2 = D.fac.dorm ? 4 : 2, n = 1 + D.bench.length;
    show(`<p class="eyebrow">Stablemaster ${D.master.name} · ${c.coins} coins</p><h2>${D.name} stable</h2><p class="small">Former yokozuna · ${D.master.yu} championship${D.master.yu === 1 ? '' : 's'} · ${D.master.wins} career wins</p>
    ${D.legacy != null ? `<p class="small"><b>${legacies[D.legacy].name}</b> · ${legacies[D.legacy].effect}</p>` : ''}
    ${D.junior ? '<p class="small">'+juniorGift(D.junior)+'</p>' : ''}
    <div class="book one"><div class="got"><b>${c.name} · you are playing him</b><span>${rankName(c.rank)}${c.last ? ' · last: ' + c.last : ''}</span></div>${D.bench.map(w => `<div class="got"><b>${w.name}</b><span>${rankName(w.rank)}${w.last ? ' · last: ' + w.last : ''}</span></div>`).join('')}</div>
    <div class="btns">${D.bench.map((w, i) => `<button ${canSw ? `data-a="c:sw${i}"` : 'disabled'}>Play as ${w.name}<small>${canSw ? 'The others train and fight on their own.' : 'Only in week 1, before training starts.'}</small></button>`).join('')}
    <button ${n < cap2 && canSw && c.coins >= 30 ? 'data-a="c:pros"' : 'disabled'}>Scout a recruit · 30 coins<small>${n >= cap2 ? 'The dormitory is full.' : canSw ? `${n} of ${cap2} beds taken.` : 'Only in week 1.'}</small></button>
    ${FAC.map(f => D.fac[f[0]] ? `<button disabled>${f[1]} · built<small>${f[3]}</small></button>` : `<button ${c.coins >= f[2] ? `data-a="c:fac:${f[0]}"` : 'disabled'}>${f[1]} · ${f[2]} coins<small>${f[3]}</small></button>`).join('')}<button data-a="c:hub" class="primary">Back</button></div>`);
  }
  function swap(i) { const D = dj(), w = D.bench[i]; if (!w || c.wk !== 1 || c.t) return stable(); w.coins = c.coins; c.coins = 0; w.year = c.year; w.bi = c.bi; w.wk = 1; D.bench[i] = c; c = w; keep(); hub(); }
  function banzuke(r, w, l) {
    const net = w - l, d = r.d, n = r.n, D = DIV[d], fl = c.fl, H = c.hist;
    if (d === 0) return { d: 1, n: 25 - w * 5 };
    if (d <= 4) {
      const stp = d === 4 ? (n > 15 ? 6 : 3) : D.step; let nt = net; if (d === 1 && w >= 3 && nt < 1) nt = 1;
      let pos = n - Math.round(nt * stp * (w === 7 ? 1.4 : 1)); if (d === 4 && w === 7) pos = n <= 15 ? 0 : Math.min(pos, 15);
      if (pos < 1) { const nx = DIV[d + 1]; return { d: d + 1, n: clamp(Math.round(nx.n - (1 - pos) * (d === 4 ? 0.5 : 0.8)), Math.ceil(nx.n * 0.45), nx.n) }; }
      if (pos > D.n) { if (d === 1) return { d: 1, n: 25 }; return { d: d - 1, n: clamp(Math.round((pos - D.n) * 0.6) + 1, 1, Math.ceil(DIV[d - 1].n * 0.5)) }; }
      return { d, n: pos };
    }
    if (d === 5) { const pos = n - net; if (pos < 1) return { d: 6, n: clamp(17 + pos, 10, 17) }; if (pos > 14) return { d: 4, n: clamp(pos - 14, 1, 15) }; return { d, n: pos }; }
    if (n >= 1) { const pos = n - net; if (pos < 1) return (w >= 8 && n <= 5) ? { d, n: 0 } : { d, n: 1 }; if (pos > 17) return { d: 5, n: clamp(pos - 17, 1, 14) }; return { d, n: pos }; }
    if (n === 0) return w >= 8 ? { d, n: -1 } : { d, n: clamp(l - w, 1, 10) };
    if (n === -1) {
      if (fl.ozRet) { fl.ozRet = false; if (w >= 10) return { d, n: -2, back: true }; }
      const h3 = H.slice(-3); if (h3.length === 3 && h3.every(x => x.d === 6 && (x.n === 0 || x.n === -1)) && h3.reduce((a, x) => a + x.w, 0) >= 33 && w >= 10) return { d, n: -2 };
      return w >= 8 ? { d, n } : w === 7 ? { d, n: 0 } : { d, n: clamp(l - w - 1, 1, 10) };
    }
    if (n === -2) {
      const h2 = H.slice(-2), h3 = H.slice(-3), oz = x => x.d === 6 && x.n === -2;
      if (h2.length === 2 && h2.every(x => oz(x) && x.yu === 1)) return { d, n: -3 };
      if (h3.length === 3 && h3.every(x => oz(x) && x.w >= 12) && h3.some(x => x.yu === 1) && h3.filter(x => x.yu === 1 || x.yu === 2).length >= 2 && H[H.length - 1].yu) return { d, n: -3 };
      if (w < 8) { if (fl.kadoban) { fl.kadoban = false; fl.ozRet = true; return { d, n: -1 }; } fl.kadoban = true; return { d, n }; }
      fl.kadoban = false; return { d, n };
    }
    return { d, n };
  }

  /* routing */
  function act(a) {
    sync();
    if (c && c.pend && c.pend.type === 'term') { c.pend = null; keep(); } // a term bout that was interrupted never counts
    // Abandoned sessions leave the week unspent and any official opponent on the card.
    if (c?.pend?.type === 'morning' || (a==='open' && ['spar','drill','shrine','school','bout','playoff','rehearsal'].includes(c?.pend?.type))) { c.pend = c.plan = null; keep(); }
    if (a === 'open') return hub(); if (a === 'prol') return prologue(); if (a === 'prolskip') return afterPrologue(null); if (a === 'pick') { if (!draft) return intro(); return pickStable(); } if (a === 'names') return pickName();
    if (c && a === 'school' && c.school != null && c.school < SCHOOL.length) { const L = SCHOOL[c.school]; c.pend = { type: 'school' }; keep(); return api.bout(pcfg(), L.real ? { name: 'Junior stablemate', arche: 'pusher', mass: Math.round(c.kg + 4), skill: 0.14, str: 0.72, color: '#8d99ae', skin: '#f3c9a0', pref: 'r' } : { name: 'Drill partner', arche: 'dummy', mass: Math.round(c.kg + 8), skill: 0.2, str: 0.8, color: '#8d99ae', skin: '#f3c9a0', pref: 'r' }, bopt({ spar: true, school: 1, drill: L.drill || '_', goal: L.goal, dummy: L.dummy, label: L.n, how: L.h })); }
    if (c && a === 'schoolskip' && c.school != null) { c.school = SCHOOL.length; keep(); return hub(); }
    if (a.slice(0, 2) === "sb") { draft = Object.assign(draft || {}, { stable: +a.slice(2) }); return pickName(); }
    if (a === 'nmB') { if (!draft) return intro(); if (api.nameB) return api.nameB('', n => begin(n), () => pickName()); return pickName(); }
    if (a === 'nmT') { if (!draft) return intro(); const v = api.clean ? api.clean((typeof document !== 'undefined' && document.getElementById('cnm') || {}).value) : ''; return v ? begin(v) : pickName(); }
    if (a.slice(0, 2) === 'nm') { if (!draft) return intro(); return begin(draft.names[+a.slice(2)]); }
    if (a === 'pros') { if (!dj()) return hub(); return prospects(); }
    if (a.slice(0, 2) === 'pr' && dj()) return recruit(+a.slice(2));
    if (!c) return hub();
    if (a === 'junior') return juniorJournal();
    if (a==='paper'||a.startsWith('paper:')) return paperAct(a);
    if (a === 'shrine' || a.startsWith('shrine:')) return shrineAct(a.slice(7));
    if (a === 'term' || a.startsWith('term:') || a.startsWith('termgo:')) { if (!termOpen()) return hub(); const [k, i] = a.split(':'); return i == null ? termCard() : k === 'term' ? termLesson(+i) : termStart(+i); }
    if (a.startsWith('folio:')) { const [, from, slot] = a.split(':'); return wrestlerProfile(from, Number(slot)); }
    if (a.slice(0, 4) === 'tab:') { tab = a.slice(4); return hub(); } if (a === 'rivals') return rivals(); if (a === 'troph') return trophies(); if (a === 'sheet') return sheet();
    if (a === 'moves') return moves(); if (a === 'home') return home(); if (a === 'retire') return retireAsk();
    if (a === 'retire2') { if (c.home.share && c.rank.n === -3 && c.rank.d === 6) return found(); return hub(); }
    if (a === 'gear') return gear(); if (a.slice(0, 5) === 'gear:') { const h = ITEMS.find(x => x[0] === a.slice(5)); c.items = c.items || {}; if (h && !c.items[h[0]] && c.coins >= h[2]) { c.coins -= h[2]; c.items[h[0]] = 1; api.sfx('coin'); keep(); } return gear(); }
    if (a.slice(0, 4) === 'buy:') { const h = HOME.find(x => x[0] === a.slice(4)); if (h && !c.home[h[0]] && c.coins >= h[2]) { c.coins -= h[2]; c.home[h[0]] = 1; api.sfx('coin'); keep(); } return home(); }
    if (dj()) { if (a === 'dojo') return stable(); if (a.slice(0, 2) === 'sw') return swap(+a.slice(2)); if (a.slice(0, 4) === 'fac:') { const f = FAC.find(x => x[0] === a.slice(4)); if (f && !dj().fac[f[0]] && c.coins >= f[2]) { c.coins -= f[2]; dj().fac[f[0]] = 1; keep(); } return stable(); } }
    if (a === 'hub') return hub(); if (a === 'story') return nextStory(); if (a.slice(0, 2) === 'ch') return choose(+a.slice(2)); if (a === 'tips') return tips(); if (a === 'hist') return hist();
    if (a === 'wipe') return show(`<h2>Retire ${c.name}?</h2><p class="lede">${dj() ? 'He leaves the stable for good.' : 'This ends the career for good and starts a new story.'}</p><div class="btns"><button data-a="c:wipe2">Yes, retire</button><button data-a="c:hub" class="primary">No, keep going</button></div>`);
    if (a === 'wipe2') { const D = dj(); if (D && D.bench.length) { const w = D.bench.shift(); w.coins = c.coins; c = w; keep(); return hub(); } if (D) { D.coins = c.coins; D.year = c.year; D.bi = c.bi; } c = null; S().career = null; api.store(); return hub(); }
    if(a==='grounds'||a==='journal'||/^(room|visit|talk):/.test(a))return walkAct(a);
    if (a==='style'||a.startsWith('habit:')){
      if(c.t||c.pend||c.q?.length)return hub();
      const key=a.slice(6);
      if(Object.hasOwn(habits,key)&&medalLevel(key)){
        const picks=c.styleCard??=[];
        if(picks.includes(key))picks.splice(picks.indexOf(key),1);
        else if(picks.length<2)picks.push(key);
        keep();
      }
      return medalBook();
    }
    if(a.startsWith('tier:')){
      if(!c.plan?.play||!morningWork[c.plan.m]||c.pend||c.t||c.wk>4)return hub();
      const tier=Number(a.slice(5));
      if(Number.isInteger(tier)&&tier>=0&&tier<=Math.min(medalLevel(c.plan.m),3))c.plan.tier=tier;
      return planA();
    }
    if (a === 'train:play' || a === 'train:quick') {
      if (!c.plan || !morningWork[c.plan.m]) return planM();
      c.plan.play = a === 'train:play'; return planA();
    }
    if (a === 'plan') { if (c.wk > 4) return hub(); return planM(); }
    if (a.startsWith('focus:')) {
      const k = skill(a.slice(6)); if (k && !c.sk[k[0]] && !requirements(k).length) { notebook().focus = k[0]; keep(); } return moves();
    }
    if (a === 'm:lesson') return lessonPick(); if (a.slice(0, 2) === 'k:') { const k = SK.find(x => x[0] === a.slice(2)); if (!k || c.sk[k[0]] || requirements(k).length) return lessonPick(); c.plan = { m: 'lesson', k: k[0] }; return planA(); }
    if (a.slice(0, 2) === 'm:') { c.plan = { m: a.slice(2) }; return planA(); }
    if (a.slice(0, 2) === 'a:') { if (!c.plan || !aftOpts().some(o=>o[0]===a.slice(2))) return planM(); c.plan.a = a.slice(2); return runWeek(); }
    if (a === 'ev0' || a === 'ev1') return evPick(+a.slice(2));
    if (a === 'enter') { if (c.wk <= 4) return hub(); return enter(); }
    if (!c.t) return hub();
    if (a === 'tour') return tourCard();
    if(a==='corner')return corner();
    if(a.startsWith('stance:')){
      const id=a.slice(7);
      if(!c.pend&&(c.t.opp||c.t.po)&&(Object.hasOwn(plans,id)||id==='off')){
        c.t.corner=id==='off'?null:{id,day:c.t.i,playoff:!!c.t.po};keep();
      }
      return corner();
    }
    if(a==='rehearse')return cornerBout(true);
    if(a==='fight')return cornerBout(false);
    if (a === 'auto') { const r = autoBout(c.t.opp); return afterBout(r.win, r.kim, true); }
    if (a === 'autoall') return autoAll(); if (a === 'sit' && c.inj) return sit(); if (a === 'wd' && c.inj) return withdraw();
    if (a === 'pfight' && c.t.po) return cornerBout(false);
    if (a === 'pauto' && c.t.po) return autoPlayoff();
    hub();
  }
  function result(win, kim, used, evidence) {
    sync(); if (!c && draft && draft.pend) return afterPrologue(!!win); if (!c || !c.pend) return hub(); const ty = c.pend.type;
    if (ty === 'morning') {
      if (!c.plan?.a || !morningWork[c.plan.m]) { c.pend = c.plan = null; keep(); return hub(); }
      c.pend.score = Array.isArray(used) ? used.slice(0,3).filter(x => x === true).length : 0;
      return doWeek(null);
    }
    if (ty === 'shrine') return shrineResult(win, kim);
    if(ty==='rehearsal')return rehearsalResult(win,kim,evidence);
    if(ty==='playoff'&&c.pend.corner){
      const notes=[];resolvePlan(win,kim,evidence,notes);
      if(notes.length)(c.t.xq||(c.t.xq=[])).push(['Playoff','Your bout plan',notes.join('¶')]);
    }
    if (ty === 'term') return termDone(used); if (ty === 'school') return schoolDone(win, used);if (ty === 'drill') return doWeek(null, used); if (ty === 'spar') return doWeek(win, false, evidence); if (ty === 'playoff') { const notes = [], q = c.t.xq = c.t.xq || []; learnFromBout(evidence, notes, q); if (notes.length) q.push(['Playoff', 'On the clay', notes.join('¶')]); return playoffDone(win,kim); } if (ty === 'bout') return afterBout(win, kim, false, evidence); return hub();
  }
  sync();
  return { body: () => { sync(); return c ? { shp: bodyShape(), sc: clamp(0.8 + (c.kg - 80) / 400 + ((c.cm || 175) - 170) * 0.004, 0.78, 1.08), txt: `Age ${c.age} · ${Math.round(c.cm)} cm · ${Math.round(c.kg)} kg` } : null; }, st: () => { sync(); return { sek: !!c && sek(), oz: !!c && c.rank.d === 6 && c.rank.n <= -2 }; }, act, result, has: () => { sync(); return !!c || !!dj(); }, label: () => { sync(); return c ? `${c.name} · ${rankName(c.rank)}${dj() ? ' · ' + dj().name + ' stable' : ''}` : 'Your stable'; }, _c: () => c, _banzuke: (cc, r, w, l) => { c = cc; return banzuke(r, w, l); } };
}

const S = require('./sim.js');
const AR = ['pusher', 'belt', 'tech', 'giant'], M = { pusher: 140, belt: 140, tech: 112, giant: 170 }, ST = { pusher: 1, belt: 1, tech: 1.08, giant: 1 };
for (const a of process.argv.slice(4)) { const [k, v] = a.split("="); if (k in S.GRIP) S.GRIP[k] = +v; else S.TUNE[k] = +v; }
function bout(ca, cb) { const g = S.newGame(ca, cb); const A = g.a, B = g.b; S.step(g, 0); S.aiLaunch(g, A); S.aiLaunch(g, B); let n = 0, ga=0,gb=0;
  while (n++ < 120 * 90) { S.ai(g, A, B); S.ai(g, B, A); S.step(g, 1 / 120); g.ev.length = 0; if(A.hl.g||A.hr.g)ga++; if(B.hl.g||B.hr.g)gb++; if ((A.loseT != null || B.loseT != null) && g.endAt == null) g.endAt = g.t + 0.22; if (g.endAt != null && g.t >= g.endAt) return { d: S.decide(g), t: g.t, g, ga:ga/n, gb:gb/n }; } return { d: { timeout: true }, t: g.t, g }; }
const N = +process.argv[2] || 120, verbose = process.argv[3];
const out = [];
for (const a of AR) for (const b of AR) { if (a > b) continue; let w = 0, n = 0, rematches = 0, timeouts = 0, ts = 0, ga=0, gb=0; const ka = {}, kb = {};
  for (let i = 0; i < N; i++) { const sw = i & 1; const ca = { arche: a, mass: M[a], skill: 0.6, str: ST[a], pref: i % 3 ? 'r' : 'l' }, cb = { arche: b, mass: M[b], skill: 0.6, str: ST[b], pref: i % 5 ? 'r' : 'l' };
    // Vary both signature and temperament without changing the original benchmark.
    if (verbose === 'named') {
      ca.name = 'East' + (i >> 1);
      cb.name = 'West' + (i >> 1);
    }
    const r = sw ? bout(cb, ca) : bout(ca, cb); if (!r.d.W) { if (r.d.rematch) rematches++; else if (r.d.timeout) timeouts++; else throw new Error('Unknown bout outcome'); continue; } n++; ts += r.t; const aw = (r.d.W === r.g.a) !== !!sw; if (aw) { w++; ka[r.d.kim] = (ka[r.d.kim] || 0) + 1; } else kb[r.d.kim] = (kb[r.d.kim] || 0) + 1; ga+= sw?r.gb:r.ga; gb+= sw?r.ga:r.gb; }
  const top = k => Object.entries(k).sort((x, y) => y[1] - x[1]).slice(0, 4).map(e => e[0] + ':' + e[1]).join(' ');
  out.push(`${a} v ${b}: ${Math.round(w / n * 100)}%  t=${(ts / n).toFixed(1)} rematches=${rematches} timeouts=${timeouts}` + (verbose && verbose !== "named" ? `  grip ${(ga/n).toFixed(2)}/${(gb/n).toFixed(2)}\n     ${a}: ${top(ka)}\n     ${b}: ${top(kb)}` : '')); }
console.log(out.join('\n'));

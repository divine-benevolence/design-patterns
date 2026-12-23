/* Checks the arithmetic behind the labs, the Swatch Book, and the numbers quoted in the chapters. node tools/test_core.js */
const C = require('../assets/js/core.js'), fs = require('fs'), path = require('path');
let n = 0, bad = 0; const eq = (a, b, m, t = 1e-9) => { n++; const ok = typeof b === 'number' ? Math.abs(a - b) <= t : JSON.stringify(a) === JSON.stringify(b); if (!ok) { bad++; console.log('FAIL', m, a, b); } };
eq(C.params(C.tree), 2586, 'tree'); { let s = 0; C.walk(C.tree, t => { s += t[1]; }); eq(s, 2586, 'walk visits every part once'); }
eq(C.wrap(['time', 'cache', 'retry']).timers, [3, 0], 'timer outside'); eq(C.wrap(['cache', 'retry', 'time']).timers, [1, 1, 1], 'timer inside'); eq(C.wrap(['time', 'retry', 'cache']).t2, 0, 'second call is free');
{ const s = 'AABACABA'.split(''); eq(C.lazy(s, 'eager', 2, 4, 1).t, 24, 'eager'); eq(C.lazy(s, 'none', 2, 4, 1).t, 40, 'no cache'); eq(C.lazy(s, 'cache', 2, 4, 1).loads, 4, 'two places'); eq(C.lazy(s, 'cache', 4, 4, 1).loads, 3, 'four places'); }
{ const q = C.lora({ n: 100, base: 16, layers: 32, mats: 4, d: 4096, r: 16, bytes: 2 }); eq(q.copies, 1600, 'copies'); eq(q.one * 1000, 33.554432, 'one patch in MB', 1e-6); }
{ /* the reweighted fits are at least as good as their neighbours */ const xs = C.range(9, i => i), ys = [1, 1.6, 1.9, 2.6, 3.1, 3.4, 4.1, 4.4, 12], L = { mse: r => r * r, mae: Math.abs, huber: r => Math.abs(r) <= 1 ? r * r / 2 : Math.abs(r) - .5 }; for (const k in L) { const f = C.fit(xs, ys, k), v = (a, b) => C.sum(xs.map((x, i) => L[k](ys[i] - a * x - b))); for (const [da, db] of [[.01, 0], [-.01, 0], [0, .01], [0, -.01], [.01, -.04], [-.01, .04]]) eq(v(f.a + da, f.b + db) >= v(f.a, f.b) - 1e-6, true, 'best line, ' + k); } }
eq(C.events({ stop: 1, save: 1 }).epochs, 7, 'stopper'); eq(C.events({ crash: 1 }).dead, true, 'a listener ends the run'); eq(C.events({ crash: 1, guard: 1 }).epochs, 8, 'guarded');
eq(C.chain(['cache', 'rules', 'small', 'large']).cost, .01 + .7 * .02 + .595 * 1 + .238 * 20, 'chain', 1e-9); eq(C.chain(['large', 'small']).cost, 20, 'large first');
for (const s in C.FSM) for (const k in C.FSM[s]) eq(!!C.FSM[C.FSM[s][k]], true, 'state exists'); eq(C.FSM.trained.release, undefined, 'no untested release');
eq(C.flow(200, true, 5), { first: 3, total: 15, peak: 3 }, 'lazy'); eq(C.flow(200, false, 5).total, 405, 'lists');
{ const r = C.forward([1, .5]); eq(r.o[0], .85, 'forward', 1e-9); eq(C.forward([1, .5], 0).o[0], .35, 'patched', 1e-9); }
{ const L = [4, 31, 7, 12, 28, 5, 9, 33, 6, 14, 30, 8]; eq(C.pad(L, 4, true).waste < C.pad(L, 4, false).waste, true, 'sorting saves'); eq(C.pad(L, 1).waste, 0, 'alone'); }
{ const b = C.best(180, 3); for (const d of [-3, 3]) eq(C.ckpt(180, 3, b + d) > C.ckpt(180, 3, b), true, 'best interval'); }
eq(C.split('data', 8, 112, 160).hold, 132, 'data parallel'); eq(C.split('shard', 8, 112, 160).hold, 34, 'sharded');
eq(C.stale('report').min, 1, 'only the report'); eq(C.stale('labels').min, 190, 'labels'); eq(C.stale('photos').min, 200, 'photos');
{ const o = { rate: 100, size: 16, wait: 5, a: 18, b: 1 }; eq(C.serve({ ...o, size: 1 }).over, true, 'one by one is too slow'); eq(C.serve(o).p95 < 60, true, 'groups keep up'); eq(C.serve({ ...o, rate: 1, wait: 0 }).p50, 19, 'alone', 1e-6); }
{ const B = { T: 60, from: 10, to: 40, limit: 3, rest: 8, lim: 5 }; eq(C.breaker({ ...B, on: false }).wait, 150, 'no breaker'); eq(C.breaker({ ...B, on: true }).wait, 30, 'breaker'); }
{ const e = C.ends(), o = { small: 1, large: 20 }; eq(C.route(1.2, o).cost, 21, 'pays for both'); eq(C.route(1.2, o).ok, e.large, 'all large', 1e-9); eq(C.route(-1, o).ok, e.small, 'all small', 1e-9); }
{ const t = C.team(8, 3, 0); eq(t.par, Math.max(...t.t), 'as long as the slowest'); eq(C.team(8, 3, 20).kept, 5, 'three given up'); }
eq(C.bestof(1, .4, .9, .1), .4, 'one try', 1e-9); eq(C.bestof(8, .4, .5, .5), .4, 'a judge that knows nothing', 1e-9); eq(C.bestof(8, .4, 1, 0), 1 - .6 ** 8, 'perfect judge', 1e-9);
{ /* against drawing it a hundred thousand times */ const r = C.rng(1); let ok = 0; for (let i = 0; i < 1e5; i++) { const w = [], p = []; for (let k = 0; k < 5; k++) { const g = r() < .4; w.push(g); if (r() < (g ? .8 : .3)) p.push(g); } const from = p.length ? p : w; if (from[Math.floor(r() * from.length)]) ok++; } eq(C.bestof(5, .4, .8, .3), ok / 1e5, 'best of five, simulated', .006); }
{ const docs = ['Bring back a purchase within thirty days and get your money.', 'A broken zip is repaired free in the first year.', 'Return parcels in Norway go to Oslo.', 'Order 7731 waits at customs.'], s = C.bm25('where is order 7731', docs); eq(+s[3].toFixed(2), 2.87, 'same score as the snippet in chapter 37'); eq(+s[1].toFixed(2), 1.11, 'and the second'); }
eq(C.rrf([[1, 2], [2, 1]], 60)[0], 1 / 61 + 1 / 62, 'fusion', 1e-12); eq(C.topo.all(12), 132, 'all to all'); eq(C.topo.hub(12), 22, 'hub');
eq(!!C.keep('note', 1200).facts.wool, true, 'notes keep the wool'); eq(!!C.keep('last', 1200).facts.wool, false, 'the last turns do not');
/* the Swatch Book: every swatch has a chapter and a cloth */
const root = path.join(__dirname, '..'); globalThis.V = {}; require('../assets/js/swatch.js');
const P = fs.readFileSync(root + '/_data/patterns.yml', 'utf8').split('\n').filter(l => l.startsWith('- {')), g = (l, k) => (l.match(new RegExp('\\b' + k + ': "?([^",}]+)')) || [])[1], ids = new Set();
for (const l of P) { const id = g(l, 'id'); eq(ids.has(id), false, 'twice ' + id); ids.add(id); eq(fs.existsSync(`${root}/${g(l, 'u')}.md`), true, 'chapter of ' + id); eq(!!V.CLOTH[id], true, 'cloth of ' + id); eq(!!V.PAL[g(l, 'g')], true, 'colours of ' + id); eq(['made', 'how', 'who', 'where', 'fail', 'see'].includes(g(l, 'v')), true, 'filter of ' + id); }
eq(P.filter(l => /gof: true/.test(l)).length, 23, 'the 23'); eq(P.length, 44, 'forty-four swatches');
for (const f of fs.readdirSync(root).filter(f => /^(\d|app).*\.md$/.test(f))) { const m = fs.readFileSync(root + '/' + f, 'utf8').match(/^sw: (\w+)/m); if (m) eq(ids.has(m[1]), true, 'cloth of page ' + f); }
/* a claim in a page: <!--n:expression=value--> */
let claims = 0;
for (const f of fs.readdirSync(root).filter(f => f.endsWith('.md'))) for (const m of fs.readFileSync(root + '/' + f, 'utf8').matchAll(/<!--n:(.+?)=(-?[\d.]+)-->/g)) { claims++; const v = eval(m[1]), d = (m[2].split('.')[1] || '').length; eq(v, +m[2], `${f}: ${m[1]}`, .5 * 10 ** -d * 1.02); }
console.log(bad ? bad + ' failed' : `${n} checks passed, ${claims} of them numbers quoted in chapters; ${P.length} swatches`); process.exit(bad ? 1 : 0);

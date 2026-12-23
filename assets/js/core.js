/* Pure arithmetic behind the labs. Tested by tools/test_core.js. No DOM here. */
(function (root) {
  'use strict';
  var C = {}, M = Math;
  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function R(n, f) { var a = []; for (var i = 0; i < n; i++) a.push(f(i)); return a; }
  C.sum = sum; C.range = R;
  C.rng = function (seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = M.imul(a ^ a >>> 15, 1 | a); t = t + M.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  C.quant = function (a, q) { var s = a.slice().sort(function (x, y) { return x - y; }); return s[M.min(s.length - 1, M.max(0, M.ceil(q * s.length) - 1))]; };

  /* 9. a tree of modules: [name, own parameters, children] */
  C.tree = ['reader', 0, [['stem', 0, [['conv1', 80], ['norm1', 16]]], ['blocks', 0, [['block 0', 0, [['conv', 584], ['norm', 16]]], ['block 1', 0, [['conv', 584], ['norm', 16]]]]], ['head', 1290]]];
  C.params = function (t) { return t[1] + sum((t[2] || []).map(C.params)); };
  C.walk = function (t, f, path, depth) { path = path || t[0]; depth = depth || 0; f(t, path, depth); (t[2] || []).forEach(function (k) { C.walk(k, f, path + '/' + k[0], depth + 1); }); };

  /* 11. wrappers, outermost first. One call: the service fails twice, then answers after 1 s; the second call asks the same again */
  C.wrap = function (order) {
    var log = [], fails = 2, cache = false, t = 0;
    function core() { t += 1; if (fails > 0) { fails--; log.push([2, 'predict: failed']); return false; } log.push([1, 'predict: answered']); return true; }
    function layer(i) {
      if (i === order.length) return core(); var k = order[i];
      if (k === 'time') { var a = t, ok = layer(i + 1); log.push([ok ? 0 : 2, 'timer: ' + (t - a) + ' s']); return ok; }
      if (k === 'retry') { for (var n = 0; n < 4; n++) { if (layer(i + 1)) return true; log.push([0, 'retry: once more']); } return false; }
      if (cache) { log.push([1, 'cache: seen before']); return true; } var r = layer(i + 1); if (r) cache = true; return r;
    }
    var a = layer(0), n1 = log.length, t1 = t; layer(0); return { log: log, first: n1, ok: a, t1: t1, t2: t - t1, timers: log.filter(function (l) { return l[1].indexOf('timer') === 0; }).map(function (l) { return +l[1].match(/\d+/)[0]; }) };
  };

  /* 13. a sequence of wishes, a loader that takes `load` seconds, `size` places in the cache (least recently used leaves) */
  C.lazy = function (seq, mode, size, load, run) { var t = mode === 'eager' ? 4 * load : 0, held = mode === 'eager' ? ['A', 'B', 'C', 'D'] : [], out = [], loads = mode === 'eager' ? 4 : 0, peak = held.length; seq.forEach(function (k) { var w = run, hit = held.indexOf(k) >= 0; if (!hit) { w += load; loads++; } if (mode !== 'eager') { if (mode === 'none') held = [k]; else { held = held.filter(function (x) { return x !== k; }); held.push(k); if (held.length > size) held.shift(); } } if (mode === 'none') held = []; peak = M.max(peak, held.length || 1); t += w; out.push({ k: k, hit: hit, w: w }); }); return { t: t, out: out, loads: loads, peak: peak }; };

  /* 14. weights in GB */
  C.lora = function (o) { var one = o.layers * o.mats * 2 * o.d * o.r * o.bytes / 1e9; return { copies: o.n * o.base, shared: o.base + o.n * one, one: one }; };

  /* 15. the same line fitted with three losses, by reweighting */
  C.fit = function (xs, ys, loss) {
    var a = 0, b = 0, w = xs.map(function () { return 1; }); for (var it = 0; it < 200; it++) { var W = sum(w), mx = sum(xs.map(function (x, i) { return w[i] * x; })) / W, my = sum(ys.map(function (y, i) { return w[i] * y; })) / W, sxy = 0, sxx = 0; xs.forEach(function (x, i) { sxy += w[i] * (x - mx) * (ys[i] - my); sxx += w[i] * (x - mx) * (x - mx); }); a = sxy / sxx; b = my - a * mx; if (loss === 'mse') break; w = xs.map(function (x, i) { var r = M.abs(ys[i] - a * x - b); return loss === 'mae' ? 1 / M.max(r, 1e-5) : r <= 1 ? 1 : 1 / r; }); } return { a: a, b: b };
  };

  /* 16. a run with listeners */
  C.VAL = [.62, .74, .81, .84, .83, .84, .82, .81];
  C.events = function (o) { var log = [], best = 0, bad = 0, stop = false, e; for (e = 0; e < C.VAL.length && !stop; e++) { var v = C.VAL[e]; log.push([e, 'loop', 'epoch ' + e + ' done, ' + v]); if (o.log) log.push([e, 'printer', 'wrote a line']); if (o.crash && e === 2) { if (!o.guard) { log.push([e, 'web plot', 'raised ConnectionError']); log.push([e, 'loop', 'training is over']); return { log: log, epochs: e + 1, dead: true, saved: o.save ? M.max(best, v) : 0 }; } log.push([e, 'web plot', 'failed, noted, ignored']); } else if (o.crash) log.push([e, 'web plot', 'sent a point']); if (v > best + 1e-9) { best = v; bad = 0; if (o.save) log.push([e, 'saver', 'kept this one']); } else { bad++; if (o.stop && bad >= 3) { log.push([e, 'stopper', 'three epochs without progress']); stop = true; } } } return { log: log, epochs: e, dead: false, saved: o.save ? best : 0 }; };

  /* 18. handlers: [name, share it can settle, cost]; average cost of a request that walks the chain */
  C.HAND = { cache: ['Seen before?', .30, .01], rules: ['A fixed answer?', .15, .02], small: ['Small model', .60, 1], large: ['Large model', 1, 20] };
  C.chain = function (order) { var left = 1, cost = 0, out = []; order.forEach(function (k) { var h = C.HAND[k]; cost += left * h[2]; out.push({ k: k, sees: left, settles: left * h[1] }); left *= 1 - h[1]; }); return { cost: cost, out: out, left: left }; };

  /* 20. model stages */
  C.FSM = { draft: { train: 'trained' }, trained: { test: 'tested', retrain: 'draft' }, tested: { release: 'live', reject: 'draft' }, live: { withdraw: 'tested', replace: 'retired' }, retired: {} };

  /* 21. n items through three steps of one unit each: lists or one at a time */
  C.flow = function (n, lazy, take) { take = M.min(take, n); return lazy ? { first: 3, total: 3 * take, peak: 3 } : { first: 2 * n + 1, total: 2 * n + take, peak: 2 * n }; };

  /* 24. a small network, two inputs, three middle values, two outputs */
  C.NET = { A: [[1, -1], [.5, 1], [-1, .5]], b: [0, -.5, .2], B: [[1, .5, -1], [-.5, 1, 1]], c: [.1, 0] };
  C.forward = function (x, patch) { var N = C.NET, z = N.A.map(function (r, i) { return r[0] * x[0] + r[1] * x[1] + N.b[i]; }), h = z.map(function (v) { return M.max(0, v); }); if (patch != null) { h = h.slice(); h[patch] = 0; } var o = N.B.map(function (r, i) { return sum(r.map(function (w, j) { return w * h[j]; })) + N.c[i]; }); return { z: z, h: h, o: o }; };

  /* 25. padding: sentences of different length in batches */
  C.pad = function (len, bs, sorted) { var a = len.slice(); if (sorted) a.sort(function (x, y) { return x - y; }); var real = sum(a), slots = 0, rows = []; for (var i = 0; i < a.length; i += bs) { var b = a.slice(i, i + bs), m = M.max.apply(null, b); slots += m * b.length; rows.push({ b: b, m: m }); } return { waste: 1 - real / slots, rows: rows, slots: slots }; };

  /* 26. lost share of the time: saving, and work done again. Best interval after Young, 1974 */
  C.ckpt = function (mtbf, save, every) { return save / every + every / (2 * mtbf); };
  C.best = function (mtbf, save) { return M.sqrt(2 * save * mtbf); };

  /* 27. what one of n devices holds and what travels, for a model of w GB of weights and optimiser */
  C.split = function (how, n, w, act) { return { data: { hold: w + act / n, sends: 'gradients, once a step' }, shard: { hold: w / n + act / n, sends: 'weights and gradients, layer by layer' }, tensor: { hold: w / n + act / n, sends: 'half-finished results, inside every layer' }, stage: { hold: w / n + act / n, sends: 'one layer’s output, between neighbours' } }[how]; };

  /* 28. a graph of steps: name: [minutes, needs] */
  C.DAG = { photos: [0, []], labels: [0, []], clean: [12, ['photos']], check: [2, ['labels']], split: [1, ['clean', 'check']], train: [180, ['split']], test: [6, ['train', 'split']], report: [1, ['test']] };
  C.stale = function (changed) { var s = {}, go = true; s[changed] = 1; while (go) { go = false; Object.keys(C.DAG).forEach(function (k) { if (!s[k] && C.DAG[k][1].some(function (d) { return s[d]; })) { s[k] = 1; go = true; } }); } return { set: s, min: sum(Object.keys(s).map(function (k) { return C.DAG[k][0]; })), all: sum(Object.keys(C.DAG).map(function (k) { return C.DAG[k][0]; })) }; };

  /* 31. requests arrive at `rate` a second; a batch leaves when `size` are there or the first has waited `wait` ms; the device needs a + b·n ms */
  C.serve = function (o) { var r = C.rng(o.seed || 5), t = 0, arr = []; while (arr.length < 3000) { t += -M.log(1 - r()) / o.rate * 1000; arr.push(t); } var free = 0, i = 0, lat = [], sizes = []; while (i < arr.length) { var open = M.max(free, arr[i]), close = arr[i] + o.wait, j = i; while (j < arr.length && j - i < o.size && arr[j] <= M.max(open, close)) j++; var full = j - i === o.size, start = full ? M.max(open, arr[j - 1]) : M.max(open, close), n = j - i, end = start + o.a + o.b * n; for (var k = i; k < j; k++) lat.push(end - arr[k]); sizes.push(n); free = end; i = j; } return { p50: C.quant(lat, .5), p95: C.quant(lat, .95), size: sum(sizes) / sizes.length, max: 1000 * o.size / (o.a + o.b * o.size), over: o.rate > 1000 * o.size / (o.a + o.b * o.size) }; };

  /* 32. a service that is down between `from` and `to`; one request a second; waiting for the time limit costs `lim` s */
  C.breaker = function (o) { var st = 'closed', bad = 0, since = 0, rows = [], wasted = 0, wait = 0; for (var t = 0; t < o.T; t++) { var down = t >= o.from && t < o.to; if (st === 'open' && t - since >= o.rest) st = 'half'; if (o.on && st === 'open') { rows.push([st, 'refused']); continue; } if (down) { wait += o.lim; wasted++; bad++; rows.push([st, 'failed']); if (o.on && (st === 'half' || bad >= o.limit)) { st = 'open'; since = t; } } else { bad = 0; rows.push([st, 'ok']); st = 'closed'; } } return { rows: rows, wasted: wasted, wait: wait }; };

  /* 34. questions of difficulty 0..1; the small model is right with 1 - d^2 … ; its confidence is 1 - d, noisy */
  C.route = function (th, o) { var r = C.rng(11), n = 2000, cost = 0, ok = 0, up = 0; for (var i = 0; i < n; i++) { var d = M.pow(r(), 1.7), sure = 1 - d + (r() - .5) * .3, ps = 1 - .95 * d * d, pl = 1 - .22 * d * d; cost += o.small; if (sure < th) { up++; cost += o.large; ok += pl; } else ok += ps; } return { cost: cost / n, ok: ok / n, up: up / n }; };
  C.ends = function () { var r = C.rng(11), a = 0, b = 0, n = 2000; for (var i = 0; i < n; i++) { var d = M.pow(r(), 1.7); r(); a += 1 - .95 * d * d; b += 1 - .22 * d * d; } return { small: a / n, large: b / n }; };

  /* 35. n parts, each about 10 s, now and then a slow one; one after the other, or all at once with a time limit */
  C.team = function (n, seed, limit) { var r = C.rng(seed || 3), t = R(n, function () { return 6 + r() * 8 + (r() < .12 ? 35 : 0); }), cut = t.map(function (x) { return limit && x > limit; }); return { t: t, cut: cut, seq: sum(t), par: M.max.apply(null, t.map(function (x) { return limit ? M.min(x, limit) : x; })), kept: n - cut.filter(Boolean).length }; };

  /* 36. n tries, each right with p; the judge passes right ones with s and wrong ones with f; one that passed is taken, or any if none did */
  function bin(n, k, p) { var c = 1; for (var i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c * M.pow(p, k) * M.pow(1 - p, n - k); }
  C.bestof = function (n, p, s, f) { var tot = 0; for (var k = 0; k <= n; k++) for (var a = 0; a <= k; a++) for (var b = 0; b <= n - k; b++) tot += bin(n, k, p) * bin(k, a, s) * bin(n - k, b, f) * (a + b ? a / (a + b) : k / n); return tot; };

  /* 37. word search (BM25), meaning search (hand-made topics) and the two together */
  C.DOCS = [['How to bring back a purchase', 'bring back a purchase within thirty days and get your money', [1, 0, 0]], ['Broken zip', 'a broken zip is repaired free in the first year', [.3, 1, 0]], ['Washing denim', 'wash denim inside out in cold water', [0, .2, 1]], ['Return address in Norway', 'return parcels in norway go to oslo', [.8, 0, 0]], ['Order 7731 is late', 'order 7731 waits at customs', [.1, 0, 0]], ['Sizes', 'measure your chest and compare with the table', [0, .1, .1]], ['Removing a stain', 'cold water and soap remove a fresh stain', [0, .3, .9]], ['Refund not received', 'a refund takes five days to reach your bank', [.9, 0, 0]]];
  C.QS = { 'can I return it': [1, 0, 0], 'order 7731': [.1, 0, 0], 'zip came off': [.2, 1, 0], 'get rid of coffee': [0, .2, 1] };
  C.words = function (s) { return s.toLowerCase().match(/[a-z0-9]+/g) || []; };
  C.bm25 = function (q, docs, k1, b) { k1 = k1 || 1.2; b = b == null ? .75 : b; var D = docs.map(C.words), N = D.length, av = sum(D.map(function (d) { return d.length; })) / N; return D.map(function (d) { return sum(C.words(q).map(function (w) { var df = D.filter(function (x) { return x.indexOf(w) >= 0; }).length, tf = d.filter(function (x) { return x === w; }).length; return df ? M.log(1 + (N - df + .5) / (df + .5)) * tf * (k1 + 1) / (tf + k1 * (1 - b + b * d.length / av)) : 0; })); }); };
  C.cos = function (a, b) { var n = function (v) { return M.sqrt(sum(v.map(function (x) { return x * x; }))) || 1; }; return sum(a.map(function (x, i) { return x * b[i]; })) / n(a) / n(b); };
  C.rank = function (s) { var o = s.map(function (v, i) { return [v, i]; }).filter(function (p) { return p[0] > .001; }).sort(function (x, y) { return y[0] - x[0] || x[1] - y[1]; }), r = s.map(function () { return 0; }); o.forEach(function (p, k) { r[p[1]] = k + 1; }); return r; };
  C.rrf = function (ranks, k) { return ranks[0].map(function (_, i) { return sum(ranks.map(function (r) { return r[i] ? 1 / (k + r[i]) : 0; })); }); };

  /* 38. messages for one round in which everybody hears what everybody knows */
  C.topo = { chain: function (n) { return 2 * (n - 1); }, hub: function (n) { return 2 * (n - 1); }, all: function (n) { return n * (n - 1); }, board: function (n) { return 2 * n; } };
  /* read: how many reports are read in total */
  C.reads = { chain: function (n) { return n * (n - 1); }, hub: function (n) { return n * (n - 1); }, all: function (n) { return n * (n - 1); }, board: function (n) { return n * (n - 1); } };

  /* 39. a talk with a tailor: [who said what, tokens, facts in it] */
  C.TALK = [['I need a coat for my brother. He is allergic to wool.', 60, 'wool'], ['Which colour does he like?', 40, ''], ['Dark green. And he is 1.94 m tall.', 50, 'tall'], ['I can show you twelve cloths. Here is the list.', 900, ''], ['Number 4 and number 9 are nice.', 40, 'cloth'], ['Here are the details of number 4.', 700, ''], ['Here are the details of number 9.', 700, ''], ['Number 9 then. With a hood.', 40, 'hood'], ['Here is a drawing with a hood.', 800, ''], ['Lovely. When will it be ready?', 40, ''], ['In three weeks. Shall I order the lining?', 60, '']];
  C.keep = function (how, budget) { var T = C.TALK, n = T.length, used = 0, kept = T.map(function () { return 0; }), i, facts = {}; if (how === 'all') { T.forEach(function (t, k) { kept[k] = 1; used += t[1]; facts[t[2]] = 1; }); } else { if (how === 'sum') { used = 220; ['tall', 'cloth', 'hood'].forEach(function (f) { facts[f] = 1; }); } if (how === 'note') { used = 60; ['wool', 'tall', 'cloth', 'hood'].forEach(function (f) { facts[f] = 1; }); } for (i = n - 1; i >= 0; i--) { if (used + T[i][1] > budget) break; used += T[i][1]; kept[i] = 1; facts[T[i][2]] = 1; } } delete facts['']; return { kept: kept, used: used, facts: facts, over: used > budget }; };
  root.C = C;
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);

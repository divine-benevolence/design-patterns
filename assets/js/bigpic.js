/* The Big Picture: one cloth with a script on it, cut and sewn into a jacket. */
(function () {
  'use strict';
  var V = window.V, R = V.rect, T = V.t, D = V.dot, M = Math, W, H, N = V.PIECES, ORD = N.map(function (p) { return p[0]; }), tall;
  function plan(t) { tall = t; W = t ? 640 : 1010; H = t ? 1010 : 660; }
  function badge(p, i) { return V.g(p[5], p[6], [D(0, 0, 13, 'bdg'), T(0, 5, i + 1, 'm b', { style: 'fill:#fff;font-size:14px' })], { id: 'b-' + p[0] }); }
  function draw(svg) {
    var cloth = V.s('g', { id: 'cloth' }, [R(40, 66, 520, 520, 'plain', { stroke: 'var(--rule-2)', 'stroke-width': 1.5 })].concat(V.SCRIPT.map(function (s, i) { return V.g(0, 0, [R(48, 75 + i * 24, 504, 22, 'cut', { id: 'cut' + (i + 1), style: 'display:none' }), T(56, 91 + i * 24, s, 'sc', { style: 'font-size:11.2px' })]); })));
    var g = [cloth, V.s('g', { id: 'seams', class: 'away' }, V.jseams()), V.s('g', { id: 'jm' }, V.jacket()), V.s('g', { id: 'ja', class: 'away' }, V.jacket({ agent: 1 }))];
    g.push(V.s('g', { id: 'bdg' }, N.map(badge)));
    svg.appendChild(V.s('g', { transform: 'translate(20 14)' }, g)); svg.classList.add('jk');
    [1, 2].forEach(function (k) { svg.appendChild(V.s('g', { id: 'names' + k, class: 'away' }, N.map(function (p, i) { var x = tall ? 30 + (i > 5 ? 310 : 0) : 650, y = tall ? 660 + i % 6 * 50 : 40 + i * 50; return V.g(x, y, [D(14, 0, 14, 'bdg'), T(14, 5, i + 1, 'm b', { style: 'fill:#fff;font-size:14px' }), T(38, 7, p[k], 'b', { style: 'font-size:20px' })]); }))); });
    svg.querySelectorAll('[id^="j-"]').forEach(function (n) { n.setAttribute('data-j', n.id.slice(2)); n.removeAttribute('id'); });
  }
  function box(x, y, w) { return { box: [x, y, w, w * 1.05] }; }
  var FULL = [10, 50, 600, 560], ST = function () { var Z = { label: [130, 40, 380], sleeves: [20, 100, 600], pocket: [110, 190, 300], left: [110, 100, 400], right: [240, 100, 400], rack: [0, -40, 360], buttons: [120, 210, 400], trim: [110, 230, 420], lining: [130, 40, 380], cuffs: [20, 210, 600], patch: [330, 240, 300], collar: [130, 40, 380] }; return [{ box: FULL }, { box: FULL }, { box: FULL }].concat(ORD.map(function (k) { return box.apply(null, Z[k]); }), [{ box: FULL }, { box: [0, 0, W, H] }, { box: [0, 0, W, H] }]); };
  function enter(i, svg) {
    var q = function (s) { return svg.querySelector(s); }, end = i >= 15, ag = i === 16, aw = function (s, on) { q(s).classList.toggle('away', !on); };
    for (var k = 1; k <= 21; k++) q('#cut' + k).style.display = i === 1 && k >= 13 && k <= 16 ? '' : 'none';
    q('#cloth').style.opacity = i < 2 ? 1 : i === 2 ? .55 : i < 9 ? .3 : 0; aw('#seams', i >= 2 && i < 15); aw('#jm', !ag); aw('#ja', ag); aw('#names1', i === 17); aw('#names2', ag);
    ORD.forEach(function (id, n) { var on = i >= n + 3, a = q('#jm [data-j=' + id + ']'); a.style.opacity = on ? i > 14 && i !== 15 ? 1 : i === 15 ? (id === 'pocket' ? 1 : .15) : 1 : 0; a.style.transition = 'opacity .6s'; q('#b-' + id).style.opacity = i >= 16 ? 1 : i === n + 3 ? 1 : 0; });
  }
  addEventListener('DOMContentLoaded', function () { var el = document.querySelector('.tour'); if (!el) return; var b = el.querySelector('.tour-stage'); plan(b.clientWidth < b.clientHeight * 1.05); V.tour(el, { w: W, h: H, draw: draw, enter: enter, stops: ST() }); });
})();

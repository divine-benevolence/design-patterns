/* The cloth. Every pattern has a motif on a 40 by 40 tile that shows how it works. V.cloth(id) returns the tile's drawing,
   V.swatch(id, w, h) a piece of it cut with pinking shears. A and B are the two colours on the ground, a and b their lines. */
(function (root) {
  'use strict';
  var V = root.V || (root.V = {}), n = 0;
  V.PAL = { make: ['#EDB33E', '#2A2350', '#FFF7E2'], fit: ['#1F6E73', '#F2EFD9', '#F29B4B'], act: ['#B8354B', '#FFE3D3', '#2B1A3A'], net: ['#2B4C8F', '#EAF0FF', '#F28C28'], ops: ['#55682F', '#F3EDC2', '#F0633A'], llm: ['#5B3A80', '#F6DCF2', '#F3C348'] };
  function r(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" class="' + c + '"/>'; }
  function o(x, y, q, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" class="' + c + '"/>'; }
  function p(d, c) { return '<path d="' + d + '" class="' + c + '"/>'; }
  var X = V.CLOTH = {
    factory: r(3, 6, 9, 28, 'A') + p('M14 20h6', 'a') + o(29, 8, 4.5, 'B') + r(25, 16, 9, 9, 'B') + p('M24.5 36l5 -9l5 9Z', 'B'),
    absfactory: o(9, 9, 6, 'A') + r(17, 3, 12, 12, 'A') + o(9, 29, 6, 'B') + r(17, 23, 12, 12, 'B') + p('M33 3v32', 'a t'),
    builder: r(2, 31, 9, 6, 'A') + r(14, 31, 9, 6, 'A') + r(14, 23, 9, 6, 'B') + r(26, 31, 9, 6, 'A') + r(26, 23, 9, 6, 'B') + r(26, 15, 9, 6, 'A') + r(26, 7, 9, 6, 'B'),
    singleton: o(20, 20, 5, 'A'),
    registry: p('M0 5h40', 'a') + p('M7 5v7M20 5v7M33 5v7', 'a t') + o(7, 18, 5, 'B') + r(15, 13, 10, 10, 'A') + p('M27.500 23l5.500 -10l5.500 10Z', 'B') + p('M0 32h40', 'a t d'),
    prototype: p('M8 6h12l5 12l-11 8l-11 -8Z', 'A') + p('M21 16h12l5 12l-11 8l-11 -8Z', 'b'),
    pool: o(10, 10, 6, 'A') + o(30, 10, 6, 'a n') + o(10, 30, 6, 'a n') + o(30, 30, 6, 'B'),
    di: r(15, 13, 14, 14, 'A') + p('M0 20h11M22 0v9M40 20h-7', 'b') + p('M8 16l5 4l-5 4M18 6l4 5l4 -5M36 16l-5 4l5 4', 'b'),
    composite: r(3, 3, 34, 34, 'A') + r(7, 7, 12, 26, 'G') + r(21, 7, 12, 12, 'G') + r(21, 21, 12, 12, 'B') + r(10, 10, 6, 8, 'B') + r(10, 21, 6, 8, 'A') + r(24, 10, 6, 6, 'A'),
    adapter: p('M0 20h9', 'a') + o(11, 20, 5, 'A') + p('M16 12h10v16h-10a8 8 0 0 0 0 -16Z', 'B') + r(28, 14, 12, 12, 'A'),
    bridge: r(0, 2, 12, 36, 'A') + r(28, 2, 12, 36, 'A') + r(8, 16, 24, 8, 'B') + p('M4 9h4M4 20h2M4 31h4M32 9h4M34 20h2M32 31h4', 'g'),
    decorator: r(2, 2, 36, 36, 'a n') + r(8, 8, 24, 24, 'b n') + r(14, 14, 12, 12, 'A'),
    facade: r(2, 4, 13, 32, 'A') + r(6, 17, 5, 8, 'G') + r(19, 4, 5, 5, 'B') + r(28, 6, 7, 7, 'B') + r(20, 14, 8, 5, 'B') + r(32, 18, 5, 9, 'B') + r(19, 24, 6, 6, 'B') + r(28, 31, 8, 5, 'B'),
    proxy: r(3, 9, 14, 22, 'a n d') + p('M18 20h5', 'b') + r(24, 9, 14, 22, 'B'),
    flyweight: o(20, 14, 9, 'B') + p('M14 21l-9 15M18 23l-3 14M22 23l3 14M26 21l9 15', 'a'),
    strategy: r(3, 4, 9, 9, 'A') + r(16, 4, 9, 9, 'A') + o(33.500, 8.500, 5, 'B') + r(3, 24, 9, 9, 'A') + p('M15.500 33.500l5 -10l5 10Z', 'B') + r(29, 24, 9, 9, 'A'),
    observer: o(20, 20, 4, 'B') + o(20, 20, 9.500, 'a n t') + o(20, 20, 14.500, 'a n t') + o(20, 20, 19.500, 'a n t'),
    template: r(3, 3, 34, 34, 'a n') + p('M3 13h34M3 27h34', 'a') + r(8, 16, 24, 8, 'B'),
    chain: r(-3, 13, 20, 14, 'a n k') + r(12, 13, 20, 14, 'b n k') + p('M27 27h16M27 13h16', 'a w'),
    command: r(3, 8, 14, 24, 'A') + r(12, 8, 14, 24, 'B') + r(21, 8, 14, 24, 'A') + p('M25 14h6M25 19h6M25 24h4', 'g t'),
    memento: p('M4 8h14v24h-14Z', 'A') + p('M23 9h13M23 14h10M23 19h13M23 24h8M23 29h11', 'b t'),
    state: o(20, 7, 5, 'A') + o(7, 31, 5, 'A') + o(33, 31, 5, 'B') + p('M25 11l7 13M27 33h-14M9 25l7 -13', 'a t') + p('M29.500 21l3 5l.8 -5.500M16 30l-4 3l4 3M12 15l4.500 -3.500l.500 5.500', 'a t'),
    iterator: p('M0 10h40', 'a d2') + p('M0 30h40', 'b d2 off'),
    visitor: r(3, 4, 9, 9, 'A') + r(26, 4, 9, 9, 'A') + r(3, 25, 9, 9, 'A') + r(26, 25, 9, 9, 'A') + p('M0 19h7.500v-4M7.500 19h23v-4M30.500 19h9.500M7.500 19v4M30.500 19v4', 'b t'),
    mediator: p('M0 0L40 40M40 0L0 40M20 0v40M0 20h40', 'a t') + o(20, 20, 7, 'B'),
    interpreter: p('M4 12l5 -6l5 6M20 6h12M4 22h8M18 18l6 8M24 18l-6 8M31 18v8M4 32h12M22 36l5 -6l5 6', 'a') + o(37, 9, 2.500, 'B') + o(37, 33, 2.500, 'B'),
    hook: p('M0 8h40M0 28h40', 'a') + p('M10 8v7a4 4 0 0 0 8 0M30 28v7a4 4 0 0 0 8 0', 'b'),
    residual: r(3, 20, 12, 12, 'A') + r(24, 20, 12, 12, 'A') + p('M0 26h3M15 26h9M36 26h4', 'a t') + p('M-3 26C2 4 14 4 19 26C24 4 36 4 41 26', 'b'),
    dataparallel: r(0, 0, 9, 40, 'A') + r(20, 0, 9, 40, 'A') + r(2, 10, 5, 5, 'B') + r(22, 10, 5, 5, 'B') + r(2, 30, 5, 5, 'G') + r(22, 30, 5, 5, 'G'),
    sharding: r(3, 3, 7, 34, 'A') + r(12, 3, 7, 34, 'B') + r(21, 3, 7, 34, 'A') + r(30, 3, 7, 34, 'B'),
    dag: p('M20 0L8 13L20 27L32 13ZM20 27v13', 'a') + o(20, 2, 4, 'B') + o(8, 13, 4, 'A') + o(32, 13, 4, 'A') + o(20, 27, 4, 'B'),
    config: r(3, 4, 22, 14, 'a n') + r(8, 11, 22, 14, 'G2') + r(8, 11, 22, 14, 'b n') + r(13, 18, 22, 14, 'A'),
    record: p('M3 6h6M12 6h3M18 6h9M30 6h4M3 16h3M9 16h9M21 16h4M28 16h7M3 26h9M15 26h3M21 26h6M30 26h5M3 36h4M10 36h6M19 36h9', 'a w2') + p('M31 36h4', 'b w2'),
    batching: o(4, 8, 2.500, 'A') + o(8, 20, 2.500, 'A') + o(3, 31, 2.500, 'A') + r(16, 4, 20, 14, 'B') + r(16, 22, 20, 14, 'B') + [20, 26, 32].map(function (x) { return o(x, 11, 2.200, 'G') + o(x, 29, 2.200, 'G'); }).join(''),
    canary: [[8, 10], [28, 10], [18, 30]].map(function (q, i) { return p('M' + (q[0] - 7) + ' ' + q[1] + 'q7 -10 13 -2l5 -1l-4 3q-3 7 -9 5l-4 3Z', i === 1 ? 'B' : 'A'); }).join(''),
    breaker: p('M0 14h12M28 14h12', 'a') + p('M12 14l14 -9', 'b') + o(12, 14, 3, 'A') + o(28, 14, 3, 'A') + p('M0 33h40', 'a t d'),
    fallback: p('M0 10h16M26 10h14', 'a') + p('M0 26h40', 'b') + p('M18 5l6 10M24 5l-6 10', 'b t'),
    react: p('M20 6a14 14 0 1 1 -12 7', 'a') + p('M20 1l-1 10l8 -5Z', 'A') + o(20, 20, 4, 'B'),
    router: p('M0 20h12L30 6h10M12 20h28M12 20L30 34h10', 'a') + o(12, 20, 4.500, 'B'),
    orchestrator: p('M20 20L5 5M20 20L35 5M20 20L5 35M20 20L35 35M20 20V3M20 20V37', 'a t') + o(20, 20, 7, 'B') + [[5, 5], [35, 5], [5, 35], [35, 35]].map(function (q) { return o(q[0], q[1], 3.500, 'A'); }).join(''),
    checker: p('M0 12C10 2 30 38 40 28', 'b') + p('M6 34L30 6', 'a') + p('M34 34L12 8', 'a') + o(28.500, 8, 2.200, 'G') + o(13.500, 10, 2.200, 'G'),
    retrieval: [0, 1, 2, 3].map(function (i) { return [0, 1, 2, 3].map(function (j) { var k = i * 4 + j; return r(2 + j * 10, 2 + i * 10, 7, 7, k === 6 || k === 9 ? 'B' : 'A f'); }).join(''); }).join(''),
    blackboard: r(5, 12, 30, 16, 'B') + p('M10 17h12M10 22h18', 'g t') + p('M8 0v9M20 0v9M32 0v9M8 40v-9M20 40v-9M32 40v-9', 'a'),
    compaction: p('M2 5h36M2 11h36M2 17h36', 'a w2') + p('M2 25h14M2 30h9', 'b w2') + p('M0 36h40', 'a t d')
  };
  
  V.pinked = function (w, h, z) { var d = 'M0 0', i, a = Math.round(w / z), b = Math.round(h / z), x = w / a, y = h / b; for (i = 0; i < a; i++) d += 'L' + (x * (i + .5)) + ' ' + z * .55 + 'L' + x * (i + 1) + ' 0'; for (i = 0; i < b; i++) d += 'L' + (w - z * .55) + ' ' + y * (i + .5) + 'L' + w + ' ' + y * (i + 1); for (i = a; i > 0; i--) d += 'L' + x * (i - .5) + ' ' + (h - z * .55) + 'L' + x * (i - 1) + ' ' + h; for (i = b; i > 0; i--) d += 'L' + z * .55 + ' ' + y * (i - .5) + 'L0 ' + y * (i - 1); return d + 'Z'; };
  V.clothDef = function (id, size, pal) { var k = 'cl' + (++n), c = V.PAL[pal || 'net']; return { id: k, css: '--sg:' + c[0] + ';--sa:' + c[1] + ';--sb:' + c[2], def: '<pattern id="' + k + '" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="scale(' + size / 40 + ')" style="--sg:' + c[0] + ';--sa:' + c[1] + ';--sb:' + c[2] + '"><rect width="40" height="40" fill="' + c[0] + '"/>' + (X[id] || '') + '</pattern>' }; };
  V.swatch = function (id, g, w, h, size) { var c = V.clothDef(id, size || 40, g); return '<svg class="cloth" viewBox="0 0 ' + w + ' ' + h + '" style="' + c.css + '" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs>' + c.def + '</defs><path d="' + V.pinked(w, h, 9) + '" fill="url(#' + c.id + ')"/></svg>'; };
})(typeof window !== 'undefined' ? window : globalThis);
/* the cloth above a chapter, with a line that says what it shows */
if (typeof document !== 'undefined') addEventListener('DOMContentLoaded', function () { var el = document.querySelector('.bolt[data-sw]'), q = el && (window.PATTERNS || []).find(function (p) { return p.id === el.dataset.sw; }); if (!q) return; el.innerHTML = window.V.swatch(q.id, q.g, 1600, 170, 56); el.appendChild(window.V.h('p', {}, q.w)); });

/* The Swatch Book: every pattern as a piece of cloth. */
addEventListener('DOMContentLoaded', function () {
  'use strict';
  var root = document.getElementById('book'); if (!root) return; var V = window.V, H = V.h, D = window.PATTERNS, st = { v: '', q: '', g: false }, btn = {}, u = function (p) { return p.u + '.html'; };
  var WH = [['', 'Everything'], ['made', 'Which thing is made'], ['how', 'How it is done'], ['who', 'Who wants to know'], ['where', 'Where it lives or runs'], ['fail', 'What goes wrong'], ['see', 'What a model sees']];
  var seg = H('div', { class: 'seg', role: 'radiogroup' }, WH.map(function (w) { return H('button', { type: 'button', role: 'radio', on: { click: function () { st.v = w[0]; filter(); } } }, w[1]); })), gb = H('input', { type: 'checkbox', on: { change: function () { st.g = gb.checked; filter(); } } }), inp = H('input', { type: 'search', placeholder: 'plugin, slow, copy…', 'aria-label': 'Search the swatches', on: { input: function () { st.q = inp.value; filter(); } } });
  var note = H('p', { 'aria-live': 'polite' }), plate = H('div', { class: 'sb-p', 'aria-live': 'polite' }), grid = H('div', { class: 'sb-g' });
  root.appendChild(H('div', { class: 'sb-c' }, [H('div', {}, [H('span', {}, 'What keeps changing?'), seg]), H('div', {}, [H('span', {}, 'Search'), inp]), H('label', {}, [gb, ' Only the 23 of 1994'])])); root.appendChild(note); root.appendChild(plate); root.appendChild(grid);
  D.forEach(function (p) { var b = btn[p.id] = H('button', { type: 'button', html: V.swatch(p.id, p.g, 150, 118, 44), on: { click: function () { show(p, true); } } }); b.appendChild(document.createTextNode(p.n)); b.appendChild(H('small', {}, p.w)); grid.appendChild(b); });
  function show(p, move) {
    D.forEach(function (q) { btn[q.id].setAttribute('aria-pressed', q === p); }); plate.innerHTML = '<div>' + V.swatch(p.id, p.g, 260, 290, 56) + '</div>';
    plate.appendChild(H('div', {}, [H('h3', {}, [p.n, p.gof ? H('small', {}, 'one of the 23') : null]), H('dl', {}, [['What hurts', p.h], ['Where to cut', p.c], ['In Python', p.p], ['You meet it in', p.m], ['Leave it when', p.x], ['The cloth', p.w]].reduce(function (a, q) { return a.concat([H('dt', {}, q[0]), H('dd', {}, q[1])]); }, [])), H('p', {}, H('a', { href: u(p) }, 'Read the chapter'))]));
    if (move) { try { history.replaceState(null, '', '#' + p.id); } catch (e) {} var r = plate.getBoundingClientRect(); if (r.bottom < 120 || r.top > innerHeight - 160) plate.scrollIntoView({ block: 'center', behavior: V.still ? 'auto' : 'smooth' }); }
  }
  function filter() { var q = st.q.toLowerCase(), n = 0; [].forEach.call(seg.children, function (b, i) { b.setAttribute('aria-checked', WH[i][0] === st.v); }); D.forEach(function (p) { var on = (!st.v || p.v === st.v) && (!st.g || p.gof) && (!q || [p.n, p.h, p.c, p.p, p.m, p.x].join(' ').toLowerCase().indexOf(q) >= 0); if (on) n++; btn[p.id].classList.toggle('dim', !on); }); note.textContent = n === D.length ? D.length + ' swatches. Touch one.' : n + ' of ' + D.length + ' match.'; }
  filter(); show(D.find(function (p) { return '#' + p.id === location.hash; }) || D.find(function (p) { return p.id === 'strategy'; }));
});

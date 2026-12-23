/* The home page: choose a change, and see where it cuts. */
addEventListener('DOMContentLoaded', function () {
  'use strict';
  var root = document.getElementById('fit'); if (!root) return; var V = window.V, H = V.h, cur = 0;
  var seg = H('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'What comes next' }, V.CHANGES.map(function (c, i) { return H('button', { type: 'button', role: 'radio', on: { click: function () { go(i); } } }, c[0]); }));
  var l = H('div', { class: 'fit-l' }), r = H('div', { class: 'fit-r' }), sv = V.svg(600, 600, V.jacket(), { class: 'jk', 'aria-label': 'A jacket whose pieces are the parts of a training program' }), lt = H('h2'), rt = H('h2'), rp = H('p'), sh = H('div');
  root.appendChild(H('div', { class: 'fit-q' }, [H('b', {}, 'A script learns to read digits. Then somebody asks for something:'), seg])); root.appendChild(l); root.appendChild(r);
  l.appendChild(lt); l.appendChild(sh); r.appendChild(rt); r.appendChild(sv); r.appendChild(rp); l.setAttribute('aria-live', 'polite');
  function go(i) {
    cur = i; var c = V.CHANGES[i]; [].forEach.call(seg.children, function (b, k) { b.setAttribute('aria-checked', k === i); });
    lt.textContent = 'In one piece: ' + c[1].length + ' lines in ' + c[1].reduce(function (n, x, k) { return n + (k && c[1][k - 1] === x - 1 ? 0 : 1); }, 0) + (c[1].some(function (x, k) { return k && c[1][k - 1] !== x - 1; }) ? ' places' : ' place');
    sh.textContent = ''; sh.appendChild(V.code(V.SCRIPT.map(function (s, k) { return [s, c[1].indexOf(k + 1) >= 0 ? 'bad' : '']; }))); rt.textContent = 'In pieces: one';
    sv.querySelectorAll('.pcg').forEach(function (g) { var on = g.id === 'j-' + c[2]; g.style.opacity = on ? 1 : .16; });
    rp.innerHTML = c[3] + ' <a href="' + c[4] + '.html">' + c[5] + '</a>';
  }
  go(0);
});

/* The jacket: a training program in twelve pieces. Used by the home page and the Big Picture. */
(function () {
  'use strict';
  var V = window.V, P = V.path, T = V.t, R = V.rect;
  V.SCRIPT = ['import torch, torch.nn as nn', 'from sklearn.datasets import load_digits', 'LR, EPOCHS, LOSS = 0.1, 5, "ce"', 'X, y = load_digits(return_X_y=True)', 'X = torch.tensor(X, dtype=torch.float32) / 16', 'y = torch.tensor(y)', 'model = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))', 'opt = torch.optim.SGD(model.parameters(), lr=LR)', 'for epoch in range(EPOCHS):', '    for i in range(0, 1500, 50):', '        xb, yb = X[i:i+50], y[i:i+50]', '        out = model(xb)', '        if LOSS == "ce":', '            loss = nn.functional.cross_entropy(out, yb)', '        elif LOSS == "margin":', '            loss = nn.functional.multi_margin_loss(out, yb)', '        opt.zero_grad(); loss.backward(); opt.step()', '    acc = (model(X[1500:]).argmax(1) == y[1500:]).float().mean()', '    print(epoch, round(acc.item(), 3))', '    open("log.txt", "a").write(f"{epoch},{acc}\\n")', '    torch.save(model, "model.pt")'];
  /* id, name, name for an agent, cloth, group, badge place */
  V.PIECES = [['label', 'Settings', 'Instructions', 'config', 'ops', 300, 124], ['sleeves', 'The loop', 'Think, act, look', 'template', 'act', 116, 330], ['pocket', 'The loss', 'Which model answers', 'strategy', 'act', 236, 262], ['left', 'The data', 'What it looks up', 'iterator', 'act', 216, 420], ['right', 'The network', 'The language model', 'composite', 'fit', 384, 420], ['rack', 'Parts by name', 'Tools by name', 'registry', 'make', 85, 42], ['buttons', 'Who wants to know', 'A log of every step', 'observer', 'act', 300, 500], ['trim', 'Wrapped around', 'A checker around it', 'decorator', 'fit', 300, 572], ['lining', 'Saved states', 'Memory', 'memento', 'net', 300, 178], ['cuffs', 'Fits other things', 'Tools of others', 'adapter', 'fit', 92, 504], ['patch', 'When it fails', 'Limits and retries', 'fallback', 'ops', 487, 352], ['collar', 'One way in', 'ask(question)', 'facade', 'fit', 356, 118]];
  var LF = 'M248 106L152 150Q184 222 168 296L160 566L297 578L297 214Z', SL = 'M150 152Q112 168 98 240L62 480L130 493L166 296Q181 222 150 152Z', CF = 'M61 481L130 494L125 532L55 519Z', CO = 'M262 88L298 148L262 190L226 116Z';
  function mir(d) { return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, function (_, x, y) { return (600 - x) + ' ' + y; }); }
  var PK = 'M194 236h84v62l-42 22l-42 -22Z';
  V.jacket = function (o) {
    o = o || {}; var defs = V.s('defs', {}), g = [defs];
    function cl(id, size) { var q = V.PIECES.find(function (p) { return p[0] === id; }), c = V.clothDef(q[3], size || 34, o.agent ? 'llm' : q[4]); defs.innerHTML += c.def; return { style: c.css + ';fill:url(#' + c.id + ')' }; }
    function pc(id, kids) { g.push(V.s('g', { id: 'j-' + id, class: 'pcg' }, kids)); }
    pc('lining', [P('M262 96L338 96L300 226Z', 'pc', cl('lining', 26))]);
    pc('sleeves', [P(SL, 'pc', cl('sleeves')), P(mir(SL), 'pc', cl('sleeves'))]);
    pc('left', [P(LF, 'pc', cl('left', 40))]); pc('right', [P(mir(LF), 'pc', cl('right', 44))]);
    pc('cuffs', [P(CF, 'pc', cl('cuffs', 30)), P(mir(CF), 'pc', cl('cuffs', 30))]);
    pc('patch', [P('M470 312q30 -10 40 26l6 46q-2 30 -26 26q-22 -4 -26 -40Z', 'pc', cl('patch', 30))]);
    pc('pocket', [P(PK, 'pc', cl('pocket', 28)), P('M200 243h72v52l-36 18l-36 -18Z', 'st')]);
    pc('trim', [P('M160 546L297 558M303 558L440 546M290 222V570M310 222V570', 'st'), P('M160 566L297 578L297 562L161 550ZM440 566L303 578L303 562L439 550Z', 'pc', cl('trim', 16))]);
    pc('buttons', [250, 310, 370, 430, 490].map(function (y) { return V.g(300, y, [V.dot(0, 0, 10, 'pc', cl('buttons', 14)), V.dot(-3, 0, 1.4, 'fi'), V.dot(3, 0, 1.4, 'fi')]); }));
    pc('collar', [P(CO, 'pc', cl('collar', 26)), P(mir(CO), 'pc', cl('collar', 26)), P('M288 84q12 -16 24 0', 'ln', { 'stroke-width': 4 })]);
    pc('label', [R(277, 104, 46, 26, 'pc', { style: 'fill:#fff' }), P('M283 112h34M283 118h24M283 124h30', 'ln', { style: 'stroke:#141B33;stroke-width:1.6' })]);
    pc('rack', [P('M8 20H150', 'ln', { 'stroke-width': 5 })].concat([24, 72, 120].map(function (x, i) { return V.g(x - 18, 22, [P('M18 0v12', 'ln'), P('M0 12h36v28l-18 10l-18 -10Z', 'pc', cl(i === 1 ? 'pocket' : 'rack', i === 1 ? 18 : 22))]); })));
    return g;
  };
  V.jseams = function () { return [LF, SL, CF, CO].reduce(function (a, d) { return a.concat([P(d, 'seam'), P(mir(d), 'seam')]); }, [P(PK, 'seam'), P('M168 292l-10 -6v12ZM432 292l10 -6v12ZM96 250l-10 -6v12ZM504 250l10 -6v12ZM200 104', 'fi')]); };
  /* a change: words, lines of the script it touches, the piece, why, chapter */
  V.CHANGES = [['A third loss', [13, 14, 15, 16], 'pocket', 'The loop calls “the loss”, whichever it is.', '15_strategy', 'Strategy'], ['More data than memory', [4, 5, 6, 10, 11, 18], 'left', 'The loop asks for the next batch and does not care where it comes from.', '21_iterator', 'Iterator'], ['Plots on a web page', [19, 20], 'buttons', 'One more listener. The loop only says “epoch done”.', '16_observer', 'Observer'], ['Go on after a crash', [9, 20, 21], 'lining', 'Everything that must survive is saved together.', '26_checkpoint', 'Checkpoint'], ['Fifty runs, other numbers', [3, 20, 21], 'label', 'Settings come from outside, and each run has its own folder.', '29_configuration', 'Configuration'], ['Eight graphics cards', [5, 6, 8, 11, 12, 17, 21], 'trim', 'A wrapper with the same shape as the network.', '27_distributed', 'Splitting the work']];
})();

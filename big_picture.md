---
title: The Big Picture
dek: One uncut cloth becomes a jacket of twelve pieces. Scroll, and watch where the seams go.
wide: true
scripts: [/assets/js/jacket.js, /assets/js/bigpic.js]
ten: |
  You could make a coat by cutting a hole for your head into a blanket. It is quick and it is warm. But if one corner gets dirty, you must wash everything. If you grow, you need a new blanket.

  A tailor cuts pieces and sews them together. It takes longer. Later you can put in longer sleeves, a new pocket or a thicker lining. Good programs are made like the tailor’s coat.
try: "Look at a jacket from the inside. Count the pieces. Which one could be exchanged without touching the others?"
src: [gof, alexander, parnas, llama3, anthropic-agents]
---
<div class="tour wide">
<div class="tour-stage"></div>
<div class="tour-cards">
<section class="stop-card"><h2>One piece of cloth</h2><p>Twenty-one lines. They load small pictures of digits, build a network, train it, print how good it is and save it.</p><p>It works. For one person on one afternoon this is good, and nothing should be cut.</p></section>
<section class="stop-card"><h2>Then the wishes come</h2><p>“Can we try another loss?” The answer is four lines in the middle of the loop, the one place where a slip ruins everything. The next wish will open the same place again.</p></section>
<section class="stop-card"><h2>Draw the seams first</h2><p>Ask what will <strong>change</strong> and what will <strong>stay</strong>. The seam goes between them.</p><p>The little triangles are notches. They show how two pieces meet, and they are all that the pieces know of each other. In a program that is an <strong>interface</strong>.</p><p class="go-to"><a href="01_introduction.html">Why cut at all</a></p></section>
<section class="stop-card"><h2>1. The label</h2><p>Size, material, how to wash. The learning rate, the number of rounds and the name of the loss move out of the code into <strong>settings</strong> that can be read and stored.</p><p class="go-to"><a href="29_configuration.html">Configuration</a></p></section>
<section class="stop-card"><h2>2. The sleeves</h2><p>Every sleeve has the same cut. So has every training loop: take a batch, measure, go back, adjust. Write the frame once and leave one window open. That is a <strong>template method</strong>.</p><p class="go-to"><a href="17_template_method.html">Template method</a></p></section>
<section class="stop-card"><h2>3. The pocket</h2><p>A pocket can be taken off and another sewn on. The loss is a <strong>strategy</strong>: the loop asks “how wrong?” and does not care who answers.</p><p class="go-to"><a href="15_strategy.html">Strategy</a></p></section>
<section class="stop-card"><h2>4. The left front</h2><p>The data arrives stitch by stitch. The loop says “next” and never asks if there are a thousand pictures or a billion. That is an <strong>iterator</strong>.</p><p class="go-to"><a href="21_iterator.html">Iterator</a></p></section>
<section class="stop-card"><h2>5. The right front</h2><p>The network is made of blocks, and each block of layers. A part and a box of parts behave alike, so one order reaches them all. That is a <strong>composite</strong>.</p><p class="go-to"><a href="09_composite.html">Composite</a></p></section>
<section class="stop-card"><h2>6. The rail</h2><p>Spare pieces hang there, each with a name. The settings say “focal”, and the <strong>registry</strong> hands down the piece. New ones hang themselves up.</p><p class="go-to"><a href="06_registry.html">Registry</a></p></section>
<section class="stop-card"><h2>7. The buttons</h2><p>The loop announces “round finished”. A printer, a plot and a stopper listen. Sew on another button and the cloth does not change. These are <strong>observers</strong>.</p><p class="go-to"><a href="16_observer.html">Observer</a></p></section>
<section class="stop-card"><h2>8. The trim</h2><p>A border goes around the edge and leaves the shape as it was. Timing, trying again, running on eight cards: all of these are wrapped <strong>around</strong> a finished piece.</p><p class="go-to"><a href="11_decorator.html">Decorator</a></p></section>
<section class="stop-card"><h2>9. The lining</h2><p>You do not see it, and it saves you when it gets cold. The <strong>checkpoint</strong> holds everything that is needed to go on from here. The largest Llama 3 was interrupted about every three hours.</p><p class="go-to"><a href="26_checkpoint.html">Checkpoint</a></p></section>
<section class="stop-card"><h2>10. The cuffs</h2><p>Here the jacket meets somebody else’s gloves. A foreign dataset, an old library: an <strong>adapter</strong> sits on the edge and knows both.</p><p class="go-to"><a href="10_adapter_bridge.html">Adapter</a></p></section>
<section class="stop-card"><h2>11. The elbow patch</h2><p>You know where it will wear through. Time limits, a second try, a simpler answer: <strong>resilience</strong> goes where things rub.</p><p class="go-to"><a href="32_resilience.html">Resilience</a></p></section>
<section class="stop-card"><h2>12. The collar</h2><p>There is one way to put it on. <code>train(settings)</code> is a <strong>facade</strong>: a single door in front of eleven pieces.</p><p class="go-to"><a href="12_facade.html">Facade</a></p></section>
<section class="stop-card"><h2>Now a new wish</h2><p>“Can we try another loss?” One piece comes off. The other eleven are not opened, not read and not tested again.</p><p>This is all that patterns are for.</p></section>
<section class="stop-card"><h2>The same cut in another cloth</h2><p>An AI agent looks like something entirely new. Lay the pattern on it, and the pieces fit. The loop becomes think, act, look. The pocket decides which model answers. The lining becomes memory.</p><p class="go-to"><a href="33_react.html">Reason and act</a></p></section>
<section class="stop-card"><h2>Your turn</h2><p>Twelve pieces and their numbers. You will rarely need all of them. Start with the one that hurts.</p><p class="go-to"><a href="swatches.html">Open the Swatch Book</a></p><p class="go-to"><a href="appendix_a_quick_reference.html">Which pattern?</a></p></section>
</div>
</div>

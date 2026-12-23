---
title: Home
permalink: /
scripts: [/assets/js/jacket.js, /assets/js/home.js]
---
<section class="jean">
<h1>Where would you cut it?</h1>
<div class="jean-t"><p>A program made from one piece of cloth works well, until somebody wants a change. This is a pattern book: it shows where to put the seams, so that the next wish touches one piece.</p>
<div class="go2"><a href="{{ '/big_picture.html' | relative_url }}">See the Big Picture</a><a class="q" href="{{ '/swatches.html' | relative_url }}">Open the Swatch Book</a></div></div>
<div class="fit" id="fit"></div>
</section>
<div class="idx">
{% for p in site.data.nav %}{% if p.line > 0 %}<section class="l-{{ p.line }}"><h2>{{ p.part }}</h2>
{% for it in p.pages %}{% assign u = it.url | append: ".html" %}{% assign pg = site.pages | where: "url", u | first %}<a href="{{ it.url | relative_url }}"><b>{{ it.n }}</b><span>{{ it.title }}</span><em>{{ pg.tease }}</em></a>
{% endfor %}</section>{% endif %}{% endfor %}
</div>
<div class="prose" markdown="1">

## Where to begin

**You have never used a pattern.** Read chapters [1](01_introduction.md), [8](08_dependency_injection.md) and [15](15_strategy.md). They hold most of the idea.

**You know the 23 and work with models.** Go to [Wiring a network](23_module_composition.md) and read on from there. Then [Pipeline](28_data_pipeline.md) and what follows.

**You build with language models.** Start with [Reason and act](33_react.md). You will be sent back to state, command and memento, because agents are made from old patterns.

**Something hurts right now.** Answer two questions in [Which pattern?](appendix_a_quick_reference.md)

## How this book works

The script on this page is real. It learns to read digits in 21 lines and gets 81 percent of new ones right after five rounds. The jacket beside it is the same program, cut into twelve pieces.

Every chapter begins with a piece of cloth whose print shows how the pattern works. Then comes what hurts, where to cut, code that was run, something to play with, and when to leave it alone. That last part matters. A seam costs something, and most programs have too few of the right ones and too many of the wrong ones.

</div>

---
sw: router
title: Router
tease: Send each question where it belongs.
dek: Look at the question first, then decide who answers. Easy ones go to the cheap model, special ones to a specialist.
quiz:
  - { q: "Router or cascade?", a: "A router decides before anyone answers. A cascade lets the cheap one answer first and checks whether that is good enough." }
  - { q: "How can a cascade cost more than the large model alone?", a: "If nearly every question is passed on, you pay for both." }
  - { q: "What should a router do when it is not sure?", a: "Take the safe way, usually the stronger model or a person." }
ten: "At the doctor’s, someone at the desk asks what is wrong. A scratch goes to the nurse, a broken arm to the surgeon. If everybody went to the surgeon, the queue would reach the street. If the person at the desk is unsure, they ask a doctor."
try: "Collect ten questions. Sort them: I know it, a book knows it, I need an expert. How did you decide? What did you do with the unclear ones?"
src: [routellm, frugalgpt, moe, anthropic-agents]
---
Most questions are easy. If the most expensive model answers them all, most of the money goes to “what are your opening hours?”

<div class="lab" data-lab="routes"></div>

## Two ways to cut

**Decide first.** A small classifier looks at the question and picks the model or the specialist. One extra call that is nearly free. It can be wrong without noticing.

**Try first.** The small model answers, something judges the answer, and only doubtful ones go on. This is a [chain](18_chain.md) with a check. It is slower for hard questions and sees more before it decides.

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

EXAMPLES = {
    "orders":  ["where is my order", "the parcel has not arrived", "track order 7731", "when will it be delivered", "my delivery is late"],
    "repairs": ["the zip is broken", "can you mend a hole", "a button came off", "the seam is torn", "repair my jacket"],
    "advice":  ["which cloth is warm", "what goes with green", "is linen good for summer", "which size should i take", "what is best for rain"]}
texts, teams = zip(*((t, k) for k, ts in EXAMPLES.items() for t in ts))
router = make_pipeline(TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 4)), LogisticRegression(C=20)).fit(texts, teams)

def route(q, sure=0.65):
    p = router.predict_proba([q])[0]
    return (router.classes_[p.argmax()] if p.max() >= sure else "a person"), round(p.max(), 2)

for q in ("my parcel is late", "the zipper broke", "is linen warm in winter", "you ruined my birthday"): print(f"{q:26}", *route(q))
```
```text
my parcel is late          orders 0.82
the zipper broke           repairs 0.85
is linen warm in winter    advice 0.76
you ruined my birthday     a person 0.57
```

Fifteen examples and a millisecond. Not every decision needs a language model. The last line matters most: the router is allowed to say that it does not know.

## What people measured

- **RouteLLM** (2024) learned from human preferences when the strong model is worth it. On one test it reached 95 percent of GPT-4’s quality with 26 percent of the calls going to it.
- **FrugalGPT** (2023) built cascades. On one set of news headlines it matched GPT-4 at 2 percent of the cost.

Both are best cases on particular tests with the models of that time. The gain depends on how many of *your* questions are easy.

The same idea lives inside models. In a **mixture of experts**, a tiny router in each layer picks a few of many blocks for each word. The [Models guide](https://divine-benevolence.github.io/models/) shows which models do it.

## Leave it when

The questions are all alike, or the bill is small. A router is one more thing that must be tested whenever a model changes.

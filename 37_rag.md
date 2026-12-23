---
sw: retrieval
title: Retrieval
tease: Look it up first, then answer.
dek: A model does not know your documents. Find the few pages that matter, put them before it, and let it answer from them.
hero: ragf
quiz:
  - { q: "Why search by word and by meaning?", a: "Meaning finds “bring back” for “return”. Words find “order 7731”, which has no meaning to compare." }
  - { q: "The answer is wrong. Where do you look first?", a: "At what was found. If the right page is not among the results, no prompt can help." }
  - { q: "What does a reranker do?", a: "It reads question and page together, slowly and carefully, for the best fifty, and puts the best on top." }
ten: "In an exam with an open book you need not know everything. You need to find the right page quickly. If you open the wrong page, you write something wrong in your best handwriting."
try: "Ask someone a question about a thick book. They may look, but only at three pages. How do they choose the three?"
src: [rag-paper, bm25, rrf, contextual, anthropic-agents]
---
A model learned from text that ended some time ago, and yours was not in it. You could train it again for each new price list. Or you look things up and hand them over.

<div class="lab" data-lab="search"></div>

## The cut

Between knowing and phrasing. Finding is a search problem and belongs to search. Phrasing belongs to the model. Then each can be tested alone.

```python
import math, re
notes = {"returns": "Bring back a purchase within thirty days and get your money.",
         "zip": "A broken zip is repaired free in the first year.",
         "norway": "Return parcels in Norway go to Oslo.",
         "order": "Order 7731 waits at customs."}
words = lambda s: re.findall(r"\w+", s.lower())

def bm25(q, k=1.2, b=0.75):                                    # rare words count more, long notes less
    docs = {n: words(t) for n, t in notes.items()}
    mean = sum(map(len, docs.values())) / len(docs)
    def score(d):
        s = 0
        for w in words(q):
            df, tf = sum(w in x for x in docs.values()), d.count(w)
            s += math.log(1 + (len(docs) - df + 0.5) / (df + 0.5)) * tf * (k + 1) / (tf + k * (1 - b + b * len(d) / mean))
        return s
    return sorted(((round(score(d), 2), n) for n, d in docs.items() if score(d) > 0), reverse=True)

def fuse(*lists, k=60):                                        # add 1 / (60 + rank) from each list
    s = {}
    for l in lists:
        for r, n in enumerate(l, 1): s[n] = s.get(n, 0) + 1 / (k + r)
    return sorted(s, key=s.get, reverse=True)

print(bm25("where is order 7731"))
print(bm25("can I return my purchase"))
print(fuse(["norway", "returns"], ["returns", "zip", "norway"]))
```
```text
[(2.87, 'order'), (1.11, 'zip')]
[(1.28, 'norway'), (1.06, 'returns')]
['returns', 'norway', 'zip']
```

## The parts, and what each is worth

**Cut into pieces.** Along headings and paragraphs, a few hundred words each. A piece cut in the middle of a table is lost for everyone.

**Say what it is about.** “It rose by three percent” is useless alone. Anthropic had a model add one line of context to each piece before indexing. In their tests, with word search beside it, that cut failed searches by 49 percent, and by 67 percent with a reranker on top.

**Search twice.** By word and by meaning, then join the two lists as above.

**Read again.** A reranker looks at the best 50 and keeps five.

**Answer with the source.** Ask for the page behind each statement, and allow “it is not in here”.

## Measure the halves separately

Collect 50 real questions and the page that answers each. *Is the right page among the five?* tests the search. *Is the answer right when the page is there?* tests the model. Most bad answers turn out to be bad searches.

## Leave it when

Everything fits in the prompt. A manual of 80 pages does, and then nothing can be missed by the search. For code and folders, an agent that searches with ordinary tools, step by step, often beats a prepared index.

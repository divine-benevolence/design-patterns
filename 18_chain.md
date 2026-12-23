---
sw: chain
title: Chain of responsibility
tease: Each desk settles it or passes it on.
dek: A row of handlers. Each looks at the request and either answers or hands it to the next one.
quiz:
  - { q: "In which order should the desks stand?", a: "Cheap ones that settle much come first. Whatever must never be skipped, such as a safety check, comes before all of them." }
  - { q: "What must happen at the end of the chain?", a: "Something. A request that nobody handled needs a clear answer and not silence." }
  - { q: "How is it different from a pipeline?", a: "In a pipeline every step runs. In a chain, one that answers ends it." }
ten: "You have a question. First you look in your own head. Then you ask your sister, then a teacher, and only then you write to a professor. The first one who knows the answer ends the search. You do not write to the professor to ask what time it is."
try: "Think of a question you had today. Who did you ask first, and who would have been next? Was that the cheapest order?"
src: [gof, starlette-mw, tv-compose, frugalgpt]
---
A question arrives at a help desk. Perhaps it was asked a minute ago. Perhaps a fixed answer exists. Perhaps a small model can do it. Only what is left needs the expensive one. Written as nested `if`s this becomes unreadable at the third level, and nobody dares to change the order.

<div class="lab" data-lab="desk"></div>

## The cut

Every desk has the same shape: it answers, or gives back `None`. The chain is a loop.

```python
seen, used = {"opening hours?": "nine to five"}, []

def remembered(q): return seen.get(q)
def rules(q):      return "Do not tell anybody your password." if "password" in q else None
def small(q):      return f"[small model] about {q!r}" if len(q.split()) <= 5 else None
def large(q):      return f"[large model] about {q!r}"

def ask(q, desks):
    for desk in desks:
        answer = desk(q)
        if answer is not None:
            used.append(desk.__name__)
            return answer
    raise LookupError(f"nobody could answer {q!r}")

desks = [remembered, rules, small, large]
for q in ("opening hours?", "I lost my password", "Do you repair zips?", "Compare wool and linen for a coat that is worn in the rain"):
    ask(q, desks)
print(used)
try: ask("Compare wool and linen for a coat", desks[:3])
except LookupError as e: print(e)
```
```text
['remembered', 'rules', 'small', 'large']
nobody could answer 'Compare wool and linen for a coat'
```

To change the order you change a list. To test without the expensive desk you shorten the list.

<div class="callout caveat" markdown="1">
**Order can be a matter of safety.** A cache in front of an access check hands one person’s answer to another. Whatever must always happen goes first and never sits behind something that may answer early.
</div>

## Two relatives

**Middleware** in a web framework is a chain in which each link also sees the answer on its way back: check the login, measure the time, compress. **Compose** in torchvision is a chain in which nobody stops early. All steps run, so it is a pipeline, and the order still matters: normalise before you turn the picture into numbers and it fails.

For the version with language models, see [Router](34_router.md).

## Leave it when

There are two desks. `answer = cached(q) or compute(q)` is the pattern in one line. Mind the trap: `or` also skips an empty text and zero.

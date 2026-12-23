---
sw: orchestrator
title: Orchestrator and workers
tease: One divides, many do, one puts together.
dek: For jobs that fall into parts which do not need each other. For all other jobs it is worse than one good worker.
quiz:
  - { q: "What must be true of the parts?", a: "They must not need each other’s results." }
  - { q: "Why does the slowest worker matter so much?", a: "The job is done when the last one is done. More workers make a slow one likelier, so give each a time limit." }
  - { q: "What must the final report say if a worker failed?", a: "That this part is missing. Otherwise the gap looks like a finding." }
ten: "If five of you look for a lost ball, one says: “You take the garden, you the cellar.” That is quicker. But if five of you write one story, each a sentence at the same time, the story makes no sense. Some work can be shared out and some cannot."
try: "Tidy a room with friends: one person gives out the corners. Then try to draw one face together, all at once. What was different?"
src: [anthropic-multi, scaling-agents, anthropic-agents, py-taskgroup]
---
“Compare the return rules of eight shops.” One worker reads eight sites one after the other, and by the eighth has forgotten the first. Eight workers each read one, and an orchestrator puts the table together.

<div class="lab" data-lab="team"></div>

## The cut

Between dividing the job and doing it. The workers get a clear order each: what to find, in which form, and where to stop. They do not know about each other.

```python
import asyncio

async def worker(shop):                              # stands in for a model with a search tool
    await asyncio.sleep({"C": 5}.get(shop, 0.01))    # C hangs today
    if shop == "D": raise ValueError("page not found")
    return f"{shop}: {30 - ord(shop) % 7} days"

async def orchestrate(shops, limit):
    async def safe(s):
        try: return await asyncio.wait_for(worker(s), limit)
        except Exception as e: return f"{s}: no answer ({type(e).__name__})"
    return await asyncio.gather(*(safe(s) for s in shops))

found = asyncio.run(orchestrate("ABCDE", limit=0.2))
print("\n".join(found))
print("complete" if not any("no answer" in f for f in found) else "The report must say that C and D are missing.")
```
```text
A: 28 days
B: 27 days
C: no answer (TimeoutError)
D: no answer (ValueError)
E: 24 days
The report must say that C and D are missing.
```

## Does it help? It depends on the job

Two measurements belong together.

- Anthropic reported in 2025 that a leader with several workers did 90 percent better than a single agent on its own research tasks. These are wide questions with many independent leads. It used about 15 times the tokens of a chat.
- A study by Google and MIT compared 180 set-ups. On a finance task that falls apart into pieces, a team with a leader did 81 percent better. On tasks where each step builds on the last, *every* team did worse than one agent, by 39 to 70 percent. Agents working side by side without a leader made errors grow 17-fold.

So the first question is not “how many agents?” It is “does part two need the answer of part one?”

## A good order for a worker

It says what to find, what form the answer should have, which sources to use, and what is *not* its job. Without the last point two workers do the same thing. Let workers write long results into files and return a short note with the address. The orchestrator’s head is the narrowest place in the whole system.

## Leave it when

The parts hang together. Writing a program is mostly such work. Splitting reading and searching off, and leaving the writing to one, is usually the better cut.

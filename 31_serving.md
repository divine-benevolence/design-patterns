---
sw: batching
title: Serving
tease: Many questions at once, and new versions without fear.
dek: Three patterns stand between a model and its users. Group the questions, let a new version in slowly, and keep the old one ready.
quiz:
  - { q: "Why is a group of 16 hardly slower than one question?", a: "Most of the time is a fixed cost per call. The device does many at once for nearly the same price." }
  - { q: "Shadow or canary?", a: "A shadow gets copies and its answers are thrown away. A canary answers a small share of real people." }
  - { q: "What is a trap in shadowing?", a: "Side effects. If the shadow also books, sends or writes, everything happens twice." }
ten: "A lift does not go up for one person and then come back for the next. It waits a moment until more have stepped in. If it waits too long, the first one gets angry. Serving a model is running a lift."
try: "Play lift with toy figures. One minute, new figures arrive as you roll a die. Try leaving at once, and try waiting for five. Who waited longest?"
src: [orca, vllm-paper, torchserve, triton, rayserve, canary-fowler]
---
## Group the questions

A graphics card that could answer 64 at once is given one at a time. It is mostly idle and yet there is a queue.

<div class="lab" data-lab="batcher"></div>

The cut is between arriving and being answered. A small queue collects questions until the group is full or the first has waited long enough.

```python
import asyncio

class Batcher:
    def __init__(self, model, size, wait): self.model, self.size, self.wait, self.q, self.sizes = model, size, wait, asyncio.Queue(), []
    async def ask(self, x):
        answer = asyncio.get_running_loop().create_future()
        await self.q.put((x, answer))
        return await answer
    async def run(self):
        while True:
            group = [await self.q.get()]
            try:
                async with asyncio.timeout(self.wait):
                    while len(group) < self.size: group.append(await self.q.get())
            except TimeoutError: pass
            self.sizes.append(len(group))
            for (_, a), out in zip(group, self.model([x for x, _ in group])): a.set_result(out)

async def main():
    b = Batcher(lambda xs: [x * x for x in xs], size=8, wait=0.05)
    worker = asyncio.create_task(b.run())
    print(await asyncio.gather(*(b.ask(i) for i in range(20))))
    print("groups of", b.sizes); worker.cancel()
asyncio.run(main())
```
```text
[0, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225, 256, 289, 324, 361]
groups of [8, 8, 4]
```

Whoever asks sees one question and one answer. Nobody knows about groups.

Language models need more. Answers have different lengths, and a group that waits for its longest member wastes most of the card. **Continuous batching** (Orca, 2022) lets a finished one leave and a new one step in after every word. vLLM, SGLang and TensorRT-LLM all do it.

## Let the new one in slowly

<figure class="plate" data-fig="canaryf"><figcaption>First nobody sees the new model’s answers, then a few people do, then all. At each step you can go back in a second.</figcaption></figure>

Share people out by a fingerprint of their name and not by chance on each call. Otherwise the same person sees the old and the new one in turn.

```python
import hashlib
def version(user, share): return "new" if int(hashlib.sha256(user.encode()).hexdigest(), 16) % 1000 < share * 1000 else "old"
people = [f"user{i}" for i in range(10_000)]
at5, at20 = ({p for p in people if version(p, s) == "new"} for s in (0.05, 0.20))
print(len(at5), len(at20), "nobody falls back when the share grows:", at5 <= at20)
```
```text
486 2024 nobody falls back when the share grows: True
```

## Do not build the server

vLLM or SGLang for language models, Triton or Ray Serve for others. TorchServe, for years the usual answer, was archived in August 2025 and gets no more security fixes. The [Inference guide](https://divine-benevolence.github.io/inference/) compares them.

## Leave it when

Ten people a day use it. A function behind a web address is enough.

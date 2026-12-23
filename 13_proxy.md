---
sw: proxy
title: Proxy
tease: A stand-in that decides when to wake the real thing.
dek: It looks like the real thing and stands in front of it. Behind it, the real one may be asleep, far away, or eight copies.
quiz:
  - { q: "What is the difference between a proxy and a decorator?", a: "They are built alike. A decorator adds something. A proxy controls access: whether, when and where the real thing is used." }
  - { q: "What does DistributedDataParallel stand in for?", a: "Your model. You call it like the model, and it also exchanges gradients with the copies on other devices." }
  - { q: "Why does a tensor on the “meta” device cost nothing?", a: "It has a shape and a type but no numbers. It stands in for a tensor that has not been loaded." }
ten: "At a restaurant the menu shows a picture of the cake. The cake is baked when you order it, not when you sit down. The picture stands in for the cake. If nobody orders, nobody bakes."
try: "Make a menu for a small pretend café. Only prepare what somebody orders. How many things did you never have to make?"
src: [gof, torch-ddp, torch-meta, py-functools]
---
The service offers four models. Loading all of them at the start takes minutes and fills the card, and one of them is asked for once a week. Load them on demand, and every caller must check whether it is there. Unless something stands in front and does that for them.

<div class="lab" data-lab="lazy"></div>

## The cut

Same outline, other timing.

```python
class Lazy:
    """Looks like the thing that load() returns. Loads it at the first touch."""
    def __init__(self, load): self._load, self._real = load, None
    def _get(self):
        if self._real is None: self._real = self._load()
        return self._real
    def __getattr__(self, name): return getattr(self._get(), name)
    def __call__(self, *a): return self._get()(*a)

class Model:
    size = 4
    def __init__(self, name): print("  loading", name, "…")
    def __call__(self, x): return x * 2

models = {n: Lazy(lambda n=n: Model(n)) for n in "ABCD"}
print("ready to serve")
print(models["A"](21), models["A"](1), models["B"].size)
```
```text
ready to serve
  loading A …
  loading B …
42 2 4
```

Two of four were loaded. For a single slow attribute, `functools.cached_property` does this in one line.

## Stand-ins for things that are far or many

**Far away.** A client object with a method `predict` sends the request over the network. Convenient, and dangerous, because a call that takes a microsecond and one that takes a second look the same. Give it a time limit, and say in its name or text that it travels.

**Many.** `DistributedDataParallel(model)` is called like your model. Behind it, each device computes its part, and the gradients are averaged before the optimizer sees them. Your loop does not change. More in [Splitting the work](27_distributed.md).

**Not there yet.** A model of 100 GB can be laid out without reserving a byte.

```python
import torch, torch.nn as nn
with torch.device("meta"):
    big = nn.Sequential(*[nn.Linear(50_000, 50_000, bias=False) for _ in range(10)])
n = sum(p.numel() for p in big.parameters())
print(f"{n / 1e9:.0f} billion weights, {n * 4 / 1e9:.0f} GB if they existed;", big[0].weight.device)
```
```text
25 billion weights, 100 GB if they existed; meta
```

This is how large models are planned: lay it out, decide which piece goes to which device, then load each piece straight to its place.

## Leave it when

People need to know. If a call is slow, may fail or costs money, a stand-in that hides it does them no favour.

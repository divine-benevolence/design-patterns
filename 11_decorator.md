---
sw: decorator
title: Decorator
tease: The same thing, with something around it.
dek: Timing, caching, retrying, logging. Extras that go around a function and leave its shape as it was.
quiz:
  - { q: "What must stay the same when you wrap something?", a: "Its outline: what goes in, what comes out and what it means." }
  - { q: "Why does the order of two wrappers matter?", a: "The outer one sees only what the inner one lets out. A timer outside a retry measures all tries together." }
  - { q: "What does functools.wraps do?", a: "It copies the name, the text and the signature, so that error messages and help still show the real function." }
ten: "A present in paper is still a present. You can add a ribbon, or a second paper. Each layer does something new, and you still give and take it in the same way. Decorators wrap functions like this."
try: "Wrap a small box in three layers and write one job on each: “count”, “check”, “remember”. Unwrap it. In which order do the jobs happen?"
src: [gof, pep318, py-functools, lora]
---
You want to know how long `predict` takes. Then you want to remember answers, then to try again when the network fails. Written into `predict`, three helpers bury one line of real work. And `embed` needs the same three.

## The cut

Go around it. A decorator takes a function and returns one with the same shape.

```python
import functools

def retry(times):
    def around(f):
        @functools.wraps(f)
        def inner(*a, **k):
            for left in reversed(range(times)):
                try: return f(*a, **k)
                except ConnectionError:
                    if not left: raise
                    print("  once more")
        return inner
    return around

mood = iter([ConnectionError(), ConnectionError(), 42])

@functools.lru_cache                            # outside: remembers good answers only
@retry(times=4)                                 # inside: sees every single try
def predict(x):
    r = next(mood)
    if isinstance(r, Exception): raise r
    return r

print(predict(1)); print(predict(1))
print(predict.__name__, predict.cache_info().hits)
```
```text
  once more
  once more
42
42
predict 1
```

The second call prints no “once more”. It never reached the service.

<div class="lab" data-lab="wrap"></div>

## Around objects too

The idea is larger than the `@` sign. An object that holds another one and has the same outline is a decorator too. The best known today is LoRA. It wraps a finished layer, freezes it, and adds a thin path beside it that learns.

```python
import torch, torch.nn as nn

class LoRA(nn.Module):
    def __init__(self, layer, r=4):
        super().__init__()
        self.layer = layer.requires_grad_(False)
        self.down = nn.Linear(layer.in_features, r, bias=False)
        self.up = nn.Linear(r, layer.out_features, bias=False)
        nn.init.zeros_(self.up.weight)                      # starts as “change nothing”
    def forward(self, x): return self.layer(x) + self.up(self.down(x))

torch.manual_seed(0)
old, x = nn.Linear(512, 512), torch.randn(2, 512)
new = LoRA(old)
print("same answers at the start:", torch.equal(old(x), new(x)))
print("learning:", sum(p.numel() for p in new.parameters() if p.requires_grad), "of", sum(p.numel() for p in new.parameters()))
```
```text
same answers at the start: True
learning: 4096 of 266752
```

Because the outline is the same, the network around it notices nothing.

## Leave it when

The extra changes the *meaning* of the result: that is another function, so give it another name. And stop at about three layers. Each one is another line in every error report and another place to look.

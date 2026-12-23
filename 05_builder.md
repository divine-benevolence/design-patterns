---
sw: builder
title: Builder
tease: Collect the wishes, check them, then make it.
dek: Things with many options are easy to make wrongly. Collect the options first, check them together, and only then build.
quiz:
  - { q: "What must be true after build()?", a: "The thing is complete and valid. Nobody ever holds a half-made one." }
  - { q: "Why does Python need builders less often than Java?", a: "Arguments have names and defaults, so a constructor with many options stays readable." }
  - { q: "Which checks belong into build()?", a: "Those that look at several options at once, such as whether one layer fits the next." }
ten: "When you order a sandwich, someone notes the bread, the cheese and “no onions”. Only when you say “that’s all” do they make it. If you ask for no bread at all, they tell you before they start, and not when you bite into it."
try: "Draw an order form for a sandwich. Which combinations should the form refuse?"
src: [gof, bloch, py-dataclass, torch-module]
---
A network has a number of layers, a width, an activation, dropout, a normalisation. Some combinations make no sense. If each piece is set one after another on a living object, there are moments when it is half finished, and code that uses it in such a moment.

<div class="lab" data-lab="steps"></div>

## In Python: a dataclass that checks itself

Collecting is what a dataclass is for. `__post_init__` runs when all values are there, so it can check them together.

```python
from dataclasses import dataclass
import torch, torch.nn as nn

@dataclass(frozen=True)
class Net:
    widths: tuple = (64, 32, 10)
    drop: float = 0.0
    heads: int = 0

    def __post_init__(self):
        wrong = []
        if len(self.widths) < 2: wrong.append("needs at least an input and an output width")
        if not 0 <= self.drop < 1: wrong.append(f"drop is {self.drop}, must be from 0 up to but not including 1")
        if self.heads and self.widths[1] % self.heads: wrong.append(f"{self.widths[1]} does not divide by {self.heads} heads")
        if wrong: raise ValueError("; ".join(wrong))

    def build(self):
        layers = []
        for a, b in zip(self.widths, self.widths[1:]):
            layers += [nn.Linear(a, b), nn.ReLU(), nn.Dropout(self.drop)]
        return nn.Sequential(*layers[:-2])            # no activation after the last one

print(Net((64, 128, 10), drop=0.1).build())
try: Net((64, 30, 10), drop=1.5, heads=4)
except ValueError as e: print("refused:", e)
```
```text
Sequential(
  (0): Linear(in_features=64, out_features=128, bias=True)
  (1): ReLU()
  (2): Dropout(p=0.1, inplace=False)
  (3): Linear(in_features=128, out_features=10, bias=True)
)
refused: drop is 1.5, must be from 0 up to but not including 1; 30 does not divide by 4 heads
```

It names all faults at once. Being told one mistake at a time is the slowest way to fill in a form.

The result is frozen. It can be printed, compared, stored next to the results and used again. That is more than the classic builder of the book gives you.

## When steps really matter

The fluent form, `Query().where(…).sort(…).limit(10)`, earns its place when the *order* carries meaning or when pieces arrive from different corners of a program. Database libraries work this way, and so does Polars: it collects the steps, rearranges them, and runs them only at `collect()`. That last word is `build()` with another name.

## Leave it when

Keyword arguments with good defaults do the job. That is nearly always.

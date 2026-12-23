---
sw: visitor
title: Visitor
tease: New questions for old parts.
dek: The parts are finished and stay as they are. New questions about them keep coming. Keep each question in one place.
quiz:
  - { q: "When does a visitor make life harder?", a: "When new kinds of parts keep coming, because every question must then learn about each new kind." }
  - { q: "What does singledispatch look at?", a: "At the type of the first argument, and picks the version written for that type." }
  - { q: "Which method of nn.Module takes a visitor?", a: "apply. It calls your function on every part of the tree." }
ten: "A doctor, a photographer and a painter each come to visit a farm. Each goes from animal to animal and does something different. The animals do not have to learn photography. If a dentist comes tomorrow, the animals stay as they are."
try: "Walk through your home three times. Count windows, then find everything red, then look for things that make noise. The rooms stay the same. What changed?"
src: [gof, wadler, pep443, torch-fx]
---
You have layers: linear, convolution, normalisation. You want to count weights. Then to estimate the computing cost. Then to draw them, to start them well, to export them. Add a method for each to each layer and every new question opens every layer, including those in a library that is not yours.

<div class="lab" data-lab="visit"></div>

## The cut

Between the parts and what is asked about them. In Python, `singledispatch` picks the right version by type.

```python
from functools import singledispatch
import torch.nn as nn

@singledispatch
def cost(m, h, w): return 0, h, w                               # anything unknown costs nothing here

@cost.register
def _(m: nn.Conv2d, h, w):
    k, s, p = m.kernel_size[0], m.stride[0], m.padding[0]
    h, w = (h + 2 * p - k) // s + 1, (w + 2 * p - k) // s + 1
    return m.weight.numel() * h * w, h, w

@cost.register
def _(m: nn.Linear, h, w): return m.weight.numel(), 1, 1

net = nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.Conv2d(16, 32, 3, stride=2, padding=1), nn.Flatten(), nn.Linear(32 * 14 * 14, 10))
h = w = 28
for m in net:
    c, h, w = cost(m, h, w)
    print(f"{type(m).__name__:8}{c:10,} multiplications  {sum(p.numel() for p in m.parameters()):7,} weights")
```
```text
Conv2d     112,896 multiplications      160 weights
ReLU             0 multiplications        0 weights
Conv2d     903,168 multiplications    4,640 weights
Flatten          0 multiplications        0 weights
Linear      62,720 multiplications   62,730 weights
```

The second convolution has few weights and does most of the work, because each of its weights is used at 196 places. That is a new question answered about classes that belong to PyTorch, and none of them was opened.

## The simplest visitor

`net.apply(f)` walks the tree and calls `f` on each part. It is how starting values are usually set:

```python
import torch, torch.nn as nn
def start(m):
    if isinstance(m, nn.Linear): nn.init.zeros_(m.bias)
net = nn.Sequential(nn.Linear(4, 4), nn.Sequential(nn.ReLU(), nn.Linear(4, 2))).apply(start)
print([m.bias.abs().sum().item() for m in net.modules() if isinstance(m, nn.Linear)])
```
```text
[0.0, 0.0]
```

## The other side of the coin

Philip Wadler called it the **expression problem** in 1998. Code can be arranged so that new parts are easy, or so that new questions are easy. Getting both is hard in any language. Methods in classes make new parts easy. Visitors make new questions easy. So ask which of the two happens more often with you.

## Leave it when

New kinds of parts are what keeps coming. And silent zeros like the one in `cost` above are risky in real use. Let the unknown case raise an error, so that a new layer is noticed.

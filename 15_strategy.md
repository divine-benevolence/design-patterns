---
sw: strategy
title: Strategy
tease: Swap the way of doing it and keep the rest.
dek: Several ways to do one step. Pull the step out, give all the ways the same shape, and pass in the one you want.
quiz:
  - { q: "Which strategies have you used without naming them?", a: "key= in sorted, a loss function, an optimizer, a learning-rate schedule, a sampling method." }
  - { q: "Strategy or factory?", a: "The strategy is the interchangeable way of doing something. A factory or registry may choose which one you get." }
  - { q: "Why is Huber’s loss calm about outliers?", a: "Beyond a certain size it grows with the miss and not with its square, so one huge miss does not outweigh everything." }
ten: "You can go to school on foot, by bicycle or by bus. The plan for the day stays the same: leave home, get there, be on time. Only the middle part is swapped. That middle part is the strategy."
try: "Sort your books by size, then by colour, then by how much you like them. The sorting works the same. What did you swap?"
src: [gof, huber, sklearn-robust, torch-optim]
---
The loop has an `if` with four losses, another with three optimizers, another with two schedules. Each new idea opens the loop, the one place where a mistake breaks everything.

<div class="lab" data-lab="losses"></div>

## The cut

Look at what all the branches have in common: they take the output and the truth, and give one number. That is the outline. Now each branch is a function, and the loop takes a function.

```python
import torch, torch.nn as nn, torch.nn.functional as F
from functools import partial
from sklearn.datasets import load_digits

X, y = (torch.tensor(a) for a in load_digits(return_X_y=True))
X = X.float() / 16

def train(loss, optimizer, epochs=15):              # knows neither losses nor optimizers
    torch.manual_seed(0)
    net = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))
    opt = optimizer(net.parameters())
    for _ in range(epochs):
        for i in range(0, 1500, 50):
            opt.zero_grad(); loss(net(X[i:i+50]), y[i:i+50]).backward(); opt.step()
    return (net(X[1500:]).argmax(1) == y[1500:]).float().mean().item()

def focal(out, y, g=2.0):                           # a new way, in a new place
    ce = F.cross_entropy(out, y, reduction="none")
    return ((1 - torch.exp(-ce)) ** g * ce).mean()

adam, sgd = partial(torch.optim.Adam, lr=0.003), partial(torch.optim.SGD, lr=0.1)
for loss in (F.cross_entropy, F.multi_margin_loss, focal):
    print(f"{loss.__name__:18}", *(f"{train(loss, o):.3f}" for o in (sgd, adam)))
```
```text
cross_entropy      0.865 0.892
multi_margin_loss  0.872 0.889
focal              0.859 0.882
```

Six combinations from three and two pieces, and the loop was written once. (One run each on a small test set of 297 digits. The differences between the losses are mostly luck, so do not read a ranking into them.)

`partial` is the quiet hero here. An optimizer needs the weights, which exist only inside `train`, and a learning rate, which you know outside. `partial` fills in the half you know.

## Function or class?

A function, until the way of doing it has settings that must be shown, or a memory. A learning-rate schedule remembers the step, so it is a class. A loss with weights for each class is easier to print as one.

## Leave it when

There is one way. An `if` with two short branches that has not changed in a year is fine. It can be read from top to bottom, which is more than any pattern can say.

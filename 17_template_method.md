---
sw: template
title: Template method
tease: A fixed frame with one open window.
dek: The order of the steps is written once. You fill in the one that is different.
quiz:
  - { q: "Who calls whom in a template method?", a: "The frame calls your step. You do not call the frame’s steps." }
  - { q: "Three of seven steps are replaced. What now?", a: "The frame no longer fits. Pass the steps in as functions, or write your own loop." }
  - { q: "What do LightningModule and a scikit-learn estimator have in common?", a: "You fill in a few methods with agreed names, and code you did not write calls them in the right order." }
ten: "Think of a birthday form: “Dear ____, come to my party on ____.” Someone wrote the letter once. You only fill in the gaps. If you want to change every second word, take a blank sheet."
try: "Write a story with five gaps and let two people fill them without seeing the story. Read both aloud."
src: [gof, lightning-module, lightning-manual, sk-develop]
---
Every training step has the same order: take a batch, compute the loss, go backwards, move the weights, clear the slopes. Mix up two and nothing crashes, the network just learns badly. It should be written once, by somebody careful.

<div class="lab" data-lab="skeleton"></div>

## The cut

```python
import torch, torch.nn as nn
from sklearn.datasets import load_digits

class Task(nn.Module):
    def loss(self, batch): raise NotImplementedError("write how wrong the network is")
    def optimizer(self): return torch.optim.Adam(self.parameters(), lr=0.003)       # may be replaced

    def fit(self, batches, epochs):                                                 # is not replaced
        opt = self.optimizer()
        for e in range(epochs):
            total = 0
            for b in batches:
                opt.zero_grad(); l = self.loss(b); l.backward(); opt.step(); total += l.item()
        return round(total / len(batches), 4)

class Digits(Task):
    def __init__(self): super().__init__(); self.net = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))
    def loss(self, b): return nn.functional.cross_entropy(self.net(b[0]), b[1])

class Repair(Task):                                                                 # another task, same frame
    def __init__(self): super().__init__(); self.net = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 64))
    def loss(self, b): return ((self.net(b[0] + 0.3 * torch.randn_like(b[0])) - b[0]) ** 2).mean()

X, y = (torch.tensor(a) for a in load_digits(return_X_y=True))
batches = list(zip((X.float() / 16).split(100), y.split(100)))
for T in (Digits, Repair):
    torch.manual_seed(0)
    print(f"{T.__name__:7} loss at the end: {T().fit(batches, epochs=20)}")
```
```text
Digits  loss at the end: 0.1358
Repair  loss at the end: 0.0284
```

`LightningModule` is this pattern grown up. You write `training_step` and `configure_optimizers`. The frame does devices, precision, saving and several machines.

## Frame or function?

The same can be done with a [strategy](15_strategy.md): `fit(loss=…, optimizer=…)`. Take the class when the steps share something, here `self.net`. Take the functions when they do not. If in doubt, take the functions, since they do not tie you to a parent.

## When the frame gets in the way

A pair of networks that compete needs two optimizers in turn. Now you replace the loss, the backward pass and the update, and you fight the frame for every one of them. Good frames have an exit for this. In Lightning it is `automatic_optimization = False`. Your own frame should have one too: let people call the steps themselves.

## Leave it when

You must read the parent to understand the child. Two levels are fine. At four, nobody knows any more whose `setup` runs.

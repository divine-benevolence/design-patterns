---
sw: composite
title: Composite
tease: A part and a box of parts look the same.
dek: If a group answers the same questions as a single part, you can nest as deep as you like and nobody has to check.
quiz:
  - { q: "Which PyTorch class is a composite?", a: "nn.Module. A layer is one, a block of layers is one, and the whole network is one." }
  - { q: "Why must layers in a list go into nn.ModuleList?", a: "A plain Python list is not looked into, so its weights are not found, moved or trained." }
  - { q: "What does the caller not have to know?", a: "Whether it holds one part or a thousand." }
ten: "A box can hold toys, and it can hold smaller boxes with toys. If you ask “how heavy are you?”, a toy tells you its weight. A box asks everything inside and adds it up. You ask both in the same way."
try: "Weigh a bag with a smaller bag in it. Then weigh every single thing and add up. Is it the same?"
src: [gof, torch-module, sk-pipeline]
---
A network is made of blocks, a block of layers, a layer of weights. You want to count the weights, move them to a graphics card, freeze some, save all. Written for each level, that is four loops in each of three places.

<div class="lab" data-lab="tree"></div>

## The cut that is no cut

Give the box the same outline as the thing. Then a question to the top runs down by itself.

```python
import torch.nn as nn

net = nn.Sequential()
net.stem = nn.Sequential(nn.Conv2d(1, 8, 3), nn.BatchNorm2d(8))
net.head = nn.Sequential(nn.Flatten(), nn.Linear(288, 10))

count = lambda m: sum(p.numel() for p in m.parameters())
for name, part in net.named_modules(): print(f"{name or 'net':8}{type(part).__name__:13}{count(part):6}")

net.stem.requires_grad_(False)                 # one order, to one box
print("still learning:", sum(p.numel() for p in net.parameters() if p.requires_grad))
```
```text
net     Sequential     2986
stem    Sequential       96
stem.0  Conv2d           80
stem.1  BatchNorm2d      16
head    Sequential     2890
head.0  Flatten           0
head.1  Linear         2890
still learning: 2890
```

`.to("cuda")`, `.eval()`, `.state_dict()`, `.parameters()` all work so: do it to yourself, then ask your children.

## The famous slip

The tree is built when you write `self.something = layer`. Put layers in an ordinary list and the tree does not know them.

```python
import torch.nn as nn

class Net(nn.Module):
    def __init__(self, box):
        super().__init__()
        self.layers = box([nn.Linear(4, 4) for _ in range(3)])

for box in (list, nn.ModuleList):
    print(f"{box.__name__:11}", sum(p.numel() for p in Net(box).parameters()), "weights found")
```
```text
list        0 weights found
ModuleList  60 weights found
```

With the list, the optimizer gets nothing from these layers. The network runs, the loss may even fall a little, and three layers never learn.

scikit-learn has the same pattern: a `Pipeline` of steps is itself something with `fit` and `predict`, so it can be a step in another pipeline, or be put whole into a search for the best settings.

## Leave it when

Nothing is ever nested, or the levels are really different things. A folder and a file are alike. A company and its employee are not: “the salary of a company” has no meaning.

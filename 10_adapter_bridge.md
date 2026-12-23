---
sw: adapter
title: Adapter and bridge
tease: Two things that should fit, and two things that both vary.
dek: An adapter makes two finished things fit. A bridge is planned beforehand, so that two sides can grow without each other.
quiz:
  - { q: "Where should the knowledge live that a foreign dataset is colour-last?", a: "In the adapter, and nowhere else." }
  - { q: "Six operations and four devices. How many pieces with and without a bridge?", a: "10 with, 24 without." }
  - { q: "When should you not write an adapter?", a: "When you own both sides. Change one of them." }
ten: "On holiday your charger does not fit the socket. You do not rebuild the charger or the hotel. You use a small adapter. A bridge is different. It is what engineers build when they already know that many roads on one side must reach many roads on the other."
try: "Look for adapters at home: for plugs, for headphones, for a garden hose. Which two things does each one join?"
src: [gof, hf-datasets, dispatcher, torch-custom-backend]
---
## Adapter: afterwards

You found a dataset. It gives dictionaries with pictures as height × width × colour, in whole numbers from 0 to 255. Your loop wants pairs, colour first, between 0 and 1. You could change the loop, and then it knows about this one dataset for ever.

<div class="lab" data-lab="plugs"></div>

```python
import numpy as np, torch
from torch.utils.data import Dataset, DataLoader

class Foreign:                                 # not yours, do not touch
    def num_rows(self): return 6
    def row(self, i): return {"image": np.full((32, 32, 3), i * 40, dtype=np.uint8), "label": i % 2}

class Fits(Dataset):                           # all we know about Foreign is in here
    def __init__(self, foreign): self.f = foreign
    def __len__(self): return self.f.num_rows()
    def __getitem__(self, i):
        r = self.f.row(i)
        x = torch.from_numpy(r["image"]).permute(2, 0, 1).float() / 255
        assert x.shape[0] == 3 and x.max() <= 1, f"row {i}: {tuple(x.shape)}, largest value {x.max():.1f}"
        return x, r["label"]

x, y = next(iter(DataLoader(Fits(Foreign()), batch_size=4)))
print(tuple(x.shape), x.dtype, round(x.max().item(), 3), y.tolist())
```
```text
(4, 3, 32, 32) torch.float32 0.471 [0, 1, 0, 1]
```

The `assert` is worth more than it looks. Wrong axes usually crash. A wrong range does not. An adapter is the border post between two worlds, so it is where you check papers.

## Bridge: beforehand

Now suppose you write a library with operations (multiply, add, sort) that must run on processors, graphics cards and phones. Every operation times every device is a table that never ends.

<div class="lab" data-lab="grid2"></div>

Agree on a small set of basic steps in the middle. Operations are written with these steps. Each device learns only these steps. PyTorch does something similar: `torch.add` does not contain code for your card. A **dispatcher** looks at where the tensor lives and calls the piece that was registered for it. A company with a new chip registers its pieces and does not touch PyTorch’s code.

| | Adapter | Bridge |
|---|---|---|
| When | the two sides exist already | before both sides exist |
| Why | they do not fit | both will grow |
| Size | small, and stays small | an agreement that others rely on |

## Leave it when

You own both sides: then fix one. Only one side varies: then a [strategy](15_strategy.md) is enough.

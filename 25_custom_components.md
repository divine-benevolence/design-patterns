---
sw: di
title: Parts of your own
tease: Layers, losses and collate functions that fit in.
dek: PyTorch leaves notches in many places. If your part has the right shape, everything around it works as before.
quiz:
  - { q: "What must a layer of your own have?", a: "super().__init__(), its weights as nn.Parameter or as other modules, and a forward." }
  - { q: "What is a buffer for?", a: "Numbers that belong to the layer, move and get saved with it, but are not learned." }
  - { q: "How do you check a backward pass that you wrote yourself?", a: "With torch.autograd.gradcheck. It compares your slopes with ones measured by tiny steps." }
ten: "With building bricks you can make a brick of your own from wood. It works if the knobs have the right size. Nobody else has to change their bricks. The size of the knobs is what everybody agreed on."
try: "Cut a new piece for a jigsaw or a brick set out of cardboard. Which sides must be exact, and which can be anything?"
src: [torch-module, torch-extend, torch-data]
---
Sooner or later the shelf is empty: you need a layer that nobody has written. Here are the notches and what each expects.

| You bring | It must have | Then you get for free |
|---|---|---|
| a layer | `forward`, weights as `nn.Parameter` | moving, saving, learning |
| a loss | two inputs, one number out | the backward pass |
| a backward pass of your own | `forward` and `backward` in a `Function` | the rest of the chain |
| a dataset | `__len__` and `__getitem__` | batches, workers, shuffling |
| a collate function | a list in, a batch out | batches of odd shapes |

## A layer

```python
import torch, torch.nn as nn

class Scale(nn.Module):
    """Brings every column to mean 0 and spread 1, then learns its own size for each."""
    def __init__(self, mean, spread):
        super().__init__()
        self.register_buffer("mean", mean); self.register_buffer("spread", spread)   # kept, not learned
        self.size = nn.Parameter(torch.ones_like(mean))                              # learned
    def forward(self, x): return (x - self.mean) / self.spread * self.size

x = torch.tensor([[1., 100.], [3., 300.]])
layer = Scale(x.mean(0), x.std(0))
print(layer(x).detach().tolist())
print("saved:", list(layer.state_dict()), " learned:", [n for n, _ in layer.named_parameters()])
```
```text
[[-0.7071067690849304, -0.7071067690849304], [0.7071067690849304, 0.7071067690849304]]
saved: ['size', 'mean', 'spread']  learned: ['size']
```

Write `self.mean = mean` without the buffer and it works, until somebody moves the model to a graphics card and one tensor stays behind.

## A backward pass

Rounding has a slope of zero nearly everywhere, so nothing can learn through it. The usual trick is to round on the way forward and to pretend on the way back that nothing happened.

```python
import torch
class Round(torch.autograd.Function):
    @staticmethod
    def forward(ctx, x): return x.round()
    @staticmethod
    def backward(ctx, g): return g                      # “straight through”

x = torch.tensor([0.4, 1.6], requires_grad=True)
torch.round(x).sum().backward(); print("honest slope:", x.grad.tolist()); x.grad = None
Round.apply(x).sum().backward();  print("useful slope:", x.grad.tolist())
```
```text
honest slope: [0.0, 0.0]
useful slope: [1.0, 1.0]
```

This one line of pretending is what makes training with rounded weights possible. The [Quantization guide](https://divine-benevolence.github.io/quantization/) follows it further.

## A collate function

Sentences differ in length, and a batch is a rectangle. What happens in the gap is up to you.

<div class="lab" data-lab="padding"></div>

## Leave it when

It exists. PyTorch has more than a hundred layers, tested by many people. Look there first, and then for a combination of two. A custom backward pass comes last. If you write one, check it with `gradcheck`.

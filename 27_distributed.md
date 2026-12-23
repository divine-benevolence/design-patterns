---
sw: dataparallel
title: Splitting the work
tease: Four places to cut when one device is not enough.
dek: Through the batch, through the weights, inside each layer, or between layers. Each cut decides what must travel.
hero: splitf
quiz:
  - { q: "Which cut do you try first when the model fits on one device?", a: "Through the batch: every device has a full copy and its own share of the examples." }
  - { q: "Why does that not help when the model is too large?", a: "Every device still holds all of it." }
  - { q: "What must be true for two devices to end with the same weights?", a: "They start equal and apply the same averaged gradient at every step." }
ten: "Four friends must colour a hundred pictures. If each takes 25, they hardly need to talk. If each colours only one corner of every picture, they pass sheets around all day. And if there is only one huge picture, it has to be cut up. How you share decides how much you talk."
try: "Colour four small pictures with a friend, once with two each, once by swapping after every colour. Which way was quicker, and why?"
src: [torch-ddp, ddp-paper, zero, megatron, gpipe, fsdp]
---
One device is too slow, or too small. These are different troubles, with different cuts.

<div class="lab" data-lab="cuts"></div>

## Through the batch, by hand

This is the most common cut, and you can check on one processor why it is allowed. The average of the gradients of two halves is the gradient of the whole.

```python
import copy, torch, torch.nn as nn
torch.manual_seed(0)
x, y = torch.randn(64, 10), torch.randn(64, 1)
loss = lambda m, x, y: ((m(x) - y) ** 2).mean()

one = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 1))
two = [copy.deepcopy(one) for _ in range(2)]                       # the same start

loss(one, x, y).backward()
for part, m in enumerate(two): loss(m, x.chunk(2)[part], y.chunk(2)[part]).backward()
d = 0
for whole, a, b in zip(one.parameters(), *(m.parameters() for m in two)):
    mean = (a.grad + b.grad) / 2                                   # this is all that travels
    d = max(d, (mean - whole.grad).abs().max().item())
print("same gradient as on one device:", d < 1e-6)
print("numbers sent per step:", sum(p.numel() for p in one.parameters()))
```
```text
same gradient as on one device: True
numbers sent per step: 385
```

`DistributedDataParallel` does that averaging, and starts it while the backward pass is still running. It is a [proxy](13_proxy.md): you call it like your model. Batch normalisation breaks the equality, because each half computes its own mean.

## The other three

**Through weights and batch** (FSDP, and ZeRO before it). Each device keeps a slice of the weights and optimizer. Before a layer runs, the slices are collected, used and dropped again. More travels, and much less is held.

**Inside each layer** (tensor parallel). Each matrix is cut and every device multiplies its strip. They exchange results within every layer, so it is used among cards in one box with fast links.

**Between layers** (pipeline parallel). Device one has the first layers, device two the next. Traffic is small. But the second waits for the first, so the batch is cut into small pieces that follow each other.

The largest models use several at once: tensor parallel inside a box, pipeline between boxes, and the batch over everything.

## In which order to try

1. Does it fit with lower precision, or by keeping fewer middle results? Then stay on one device.
2. The model fits, but it is slow: cut the batch.
3. The model does not fit: FSDP.
4. Only when that is not enough: the others.

The [Training guide](https://divine-benevolence.github.io/training/) has the details, and the [NVIDIA guide](https://divine-benevolence.github.io/nvidia/) shows the wires that the numbers travel through.

---
sw: residual
title: Wiring a network
tease: In a row, side by side, or with a way round.
dek: How blocks are joined matters as much as what is in them. One small wire made networks of a hundred layers possible.
quiz:
  - { q: "What does a skip connection add?", a: "The block’s input to its output, so the block only has to learn the difference." }
  - { q: "Why do slopes fade in a deep plain network?", a: "Going backwards they are multiplied once per layer. If each factor is a bit below one, the product is nearly nothing." }
  - { q: "Adding or laying side by side?", a: "Adding keeps the width and needs equal shapes. Side by side keeps everything and gets wider." }
ten: "Play a whispering game with forty children. At the end the sentence is gone. Now let every child also get a note with what the first one said. They only have to add what is new. The sentence arrives. That note is the skip connection."
try: "Play it both ways, with the whisper only and with a note that is passed along. Compare the last sentences."
src: [resnet, densenet, torch-module]
---
A network is made of parts, and [each part looks like a network](09_composite.md). What remains is how to join them. There are three ways, and nearly every network you know uses only these.

<div class="lab" data-lab="wiring"></div>

## The wire that goes round

In 2015 a group at Microsoft found that a plain network of 56 layers did worse than one of 20, even on the pictures it was trained on. More layers should never hurt: the extra ones could simply pass everything on. But passing on is hard to learn. So they added a wire that does it, `x + block(x)`, and trained networks of 152 layers.

You can see the reason in a few lines. We ask how much of the slope reaches the first layer.

```python
import torch, torch.nn as nn

def slope(depth, around):
    torch.manual_seed(0)
    x = torch.randn(16, 64, requires_grad=True); h = x
    for _ in range(depth):
        block = nn.Sequential(nn.Linear(64, 64), nn.Tanh())
        h = h + block(h) if around else block(h)
    h.sum().backward()
    return x.grad.norm().item() / 32

for around in (False, True):
    print("with a way round" if around else "in a row        ", *(f"{slope(d, around):9.3g}" for d in (2, 5, 10, 20, 40)))
```
```text
in a row             0.265    0.0373   0.00335  1.14e-05  1.73e-10
with a way round      1.23      1.47      2.38      3.32      7.55
```

<figure class="plate" data-fig="depthf"><figcaption>The same numbers drawn. The upright scale goes in steps of a hundred. A slope of 10⁻¹⁰ teaches the first layers nothing.</figcaption></figure>

## The three wirings

- **In a row.** `nn.Sequential`. The simplest one, and good for a few layers.
- **Way round, added.** ResNet, and every transformer. Input and output must have the same shape.
- **Side by side.** The outputs are laid next to each other. DenseNet, U-Net. Nothing is lost, and the next layer gets wider.

Keep the wiring out of the block. A small wrapper does it for any block:

```python
import torch, torch.nn as nn
class Around(nn.Module):
    def __init__(self, block): super().__init__(); self.block = block
    def forward(self, x): return x + self.block(x)

net = nn.Sequential(*[Around(nn.Sequential(nn.LayerNorm(64), nn.Linear(64, 64), nn.GELU())) for _ in range(50)])
print(tuple(net(torch.randn(2, 64)).shape), sum(p.numel() for p in net.parameters()))
```
```text
(2, 64) 214400
```

That is a [decorator](11_decorator.md): the same shape outside, something added around it.

More about whole families of networks is in the [Models guide](https://divine-benevolence.github.io/models/).

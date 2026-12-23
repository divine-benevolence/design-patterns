---
sw: hook
title: Hooks
tease: Look inside a part that you may not open.
dek: A hook is a function that PyTorch calls just before or after a layer runs. You see what flows, and you may change it.
hero: hookf
quiz:
  - { q: "Which pattern is a hook?", a: "An observer that may also replace what it observes." }
  - { q: "Why remove a hook after use?", a: "It runs at every call for ever, and it may keep large tensors alive." }
  - { q: "When do you not need a hook?", a: "When the code is yours. Return the value instead." }
ten: "A nature watcher hangs a camera on a tree. The animals live on as before, and now we know what they do at night. When the study is over, the camera comes down again. A hook is a camera on a layer."
try: "Put a jar of pebbles at a door in your home and ask everybody to move one whenever they go through. You learn something without changing the door."
src: [gof, torch-hooks, gradcam, patching]
---
You downloaded a network and want to know what its middle layer sees. You could copy its code and add a `return`. Then you own a copy that grows old. A hook hangs on from outside.

<div class="lab" data-lab="probe"></div>

## The cut

```python
import torch, torch.nn as nn
from contextlib import contextmanager
torch.manual_seed(1)
net = nn.Sequential(nn.Linear(8, 16), nn.ReLU(), nn.Linear(16, 3))

@contextmanager
def watching(module, see):                        # hangs up, and surely takes down
    handle = module.register_forward_hook(see)
    try: yield
    finally: handle.remove()

x = torch.randn(100, 8)
seen = []
with watching(net[1], lambda m, inp, out: seen.append(out.detach())): plain = net(x)
silent = (seen[0] == 0).float().mean(0)
print("each value is zero on", f"{silent.min():.0%} to {silent.max():.0%} of the inputs")

def mute(k):                                      # a hook that returns something replaces the output
    def f(m, inp, out): out = out.clone(); out[:, k] = 0; return out
    return f
moved = []
for k in range(16):
    with watching(net[1], mute(k)): moved.append((net(x) - plain).abs().mean().item())
top = max(range(16), key=moved.__getitem__)
print(f"value {top} matters most: without it the output moves by {moved[top]:.2f}, on average by {sum(moved) / 16:.2f}")
print("hooks left behind:", len(net[1]._forward_hooks))
```
```text
each value is zero on 7% to 73% of the inputs
value 4 matters most: without it the output moves by 0.06, on average by 0.03
hooks left behind: 0
```

`detach()` matters. Without it the stored tensor holds on to everything that was computed before it, and memory fills up.

## What they are used for

- **Looking**: how large are the values, how many are dead, where does a “not a number” begin?
- **Explaining**: Grad-CAM multiplies the output of a late layer with its slopes and shows which part of a picture counted.
- **Trying out**: silence a part, or swap in its value from another input, and see what changes. Researchers call it activation patching.
- **Changing**: hooks on slopes (`tensor.register_hook`) can limit or scale them.

## Things that surprise people

Hooks run only when you call `net(x)`, not `net.forward(x)`. With `torch.compile`, put them on before the first call. And a hook on the whole network does not see what happens inside.

## Leave it when

You own the code. `return h, out` is clearer than any hook.

---
sw: flyweight
title: Flyweight
tease: Many small things that share one heavy part.
dek: When a thousand objects each carry the same heavy thing, let them share one and keep only what is their own.
quiz:
  - { q: "What is the rule about the shared part?", a: "Nobody may change it, or everyone’s changes." }
  - { q: "What is shared when a hundred customers have their own LoRA?", a: "The base model. Each customer’s own part is a thin patch of some megabytes." }
  - { q: "How can you see that two parameters are shared in PyTorch?", a: "They are the same object: a is b, or the same memory address." }
ten: "A class of thirty children does not need thirty pianos. One piano stands in the room, and each child has their own small book of songs. The rule is that nobody repaints the piano."
try: "Look in your classroom or kitchen. What is shared by everyone, and what does each person have alone? What would it cost if everybody had their own?"
src: [gof, press, lora, vllm-lora, py-intern]
---
The name has nothing to do with speed. A flyweight boxer is a light one. The pattern makes objects light by taking the heavy part out of them.

<div class="lab" data-lab="share"></div>

## The cut

Go through what an object holds and ask of each piece: is it the same for everyone?

- **Shared**: the base model, the vocabulary, the font, the map.
- **Its own**: the patch, the position, the user’s name.

## Two places in a network

A language model turns each word into a row of numbers when it reads, and compares with rows of numbers when it writes. Both tables have the same shape. Ofir Press and Lior Wolf showed in 2016 that one table can do both jobs, and that the result can even be better.

```python
import torch, torch.nn as nn

class Tiny(nn.Module):
    def __init__(self, words, width, tie):
        super().__init__()
        self.read, self.write = nn.Embedding(words, width), nn.Linear(width, words, bias=False)
        if tie: self.write.weight = self.read.weight          # one table, two names

for tie in (False, True):
    m = Tiny(50_000, 512, tie)
    print(f"tied={tie!s:6}{sum(p.numel() for p in m.parameters()) / 1e6:6.1f} million weights, "
          f"{len(m.state_dict())} names in the saved file")
```
```text
tied=False   51.2 million weights, 2 names in the saved file
tied=True    25.6 million weights, 2 names in the saved file
```

With tying, two names point to one table. `parameters()` counts it once. The saved file still lists both names, which has confused many a loading script.

The second place is the lab above. Servers such as vLLM hold one base model and many LoRA patches, and can even mix customers in one batch.

## The price

Sharing works while nobody changes the shared part. The moment one customer needs a different base, they need their own, and the saving is gone for them. Mark shared things as read-only: `requires_grad_(False)`, a frozen dataclass, a tuple.

## Leave it when

The shared part is small. Python already does it for you in places: small whole numbers and many short strings exist only once.

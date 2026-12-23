---
sw: factory
title: Factory
tease: Ask for a thing by name, and let one place decide.
dek: One place that knows which thing to make. Everybody else only asks.
quiz:
  - { q: "What does a factory hide?", a: "Which class is made and how. The caller gets something that fits the outline." }
  - { q: "Why does an abstract factory make a whole set?", a: "Because the parts must match. A tokenizer of one model with the weights of another runs and gives nonsense." }
  - { q: "When is a factory useless?", a: "When there is one kind. Then call the class." }
ten: "In an ice-cream shop you say “vanilla”. You do not go behind the counter and look for the right tub. If they move the tubs, you do not notice. A factory in a program is the person behind the counter."
try: "Play shop with somebody. One orders by name only, the other one keeps changing where things are kept. Does the customer notice?"
src: [gof, hf-auto, tv-models]
---
The training script builds a network from a name. So does the test script, the export script and the web service. Then a third network arrives, and four files each need another `elif`. Forget one, and it will be the one that runs on Sunday.

<div class="lab" data-lab="kinds"></div>

## The cut

Put the choice in one function. The others ask it.

```python
import torch, torch.nn as nn

def make(name, inputs=64, classes=10):
    if name == "line": return nn.Linear(inputs, classes)
    if name == "mlp":  return nn.Sequential(nn.Linear(inputs, 32), nn.ReLU(), nn.Linear(32, classes))
    if name == "cnn":
        return nn.Sequential(nn.Unflatten(1, (1, 8, 8)), nn.Conv2d(1, 8, 3), nn.ReLU(), nn.Flatten(), nn.Linear(8 * 36, classes))
    raise ValueError(f"no network called {name!r}; there are line, mlp, cnn")

x = torch.zeros(5, 64)
for name in ("line", "mlp", "cnn"):
    m = make(name)
    print(f"{name:5}{sum(p.numel() for p in m.parameters()):6}  {tuple(m(x).shape)}")
try: make("cmn")
except ValueError as e: print(e)
```
```text
line    650  (5, 10)
mlp    2410  (5, 10)
cnn    2970  (5, 10)
no network called 'cmn'; there are line, mlp, cnn
```

Three things that look alike from outside: 64 numbers in, 10 out. The error message lists what there is. That costs half a line and saves many people ten minutes.

## When things must match

An **abstract factory** makes several things that belong together. The common case today is a language model. Its tokenizer cuts text into numbered pieces, and the weights know only that numbering.

<figure class="plate" data-fig="matching"><figcaption>Both parts come from one name, so they cannot be mixed up. The crosswise pair would often run without an error and produce rubbish.</figcaption></figure>

In Transformers, `AutoTokenizer.from_pretrained(name)` and `AutoModel.from_pretrained(name)` read one configuration file and pick the matching classes. In torchvision, `get_model("resnet50", weights="DEFAULT")` does the same for pictures, and the weights object also brings the matching preparation of the image. Use that one. Wrong preparation is a mistake without an error message.

## Leave it when

There is one kind, or the caller knows the class anyway. `Linear(64, 10)` is clearer than `make_layer("linear", 64, 10)`. And when the list in `make` passes ten names or other people want to add theirs, go on to the [registry](06_registry.md).

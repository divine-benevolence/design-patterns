---
sw: config
title: Configuration
tease: Choices outside, work inside.
dek: Everything that differs from run to run belongs in one place outside the code. Then an experiment is a line you can read.
quiz:
  - { q: "What belongs in the configuration?", a: "What you choose per run: network, learning rate, data. Not the logic, and never a password." }
  - { q: "Why check the configuration at the start?", a: "A misspelt name should fail in the first second and not after the first epoch, or, worse, never." }
  - { q: "Why does a small language in a settings file worry people?", a: "It grows. In the end you have a programming language without a debugger." }
ten: "On a washing machine you turn a dial to 30 or 60 degrees. You do not open the back to change the temperature. The dials are the configuration. A good machine also writes on a slip what it was set to."
try: "Invent a machine that makes you happy. Give it four dials. Which settings would be dangerous together?"
src: [hydra-docs, omegaconf, bergstra, twelve, gof, py-dataclass]
---
`train.py`, `train_big.py`, `train_big_new_lr.py`. Each is a copy of the first with one number changed, and a mistake that was corrected in one of them.

## The cut

Between what is chosen and what is done. The choices come in layers: a default for everything, a file for this experiment, and a word on the command line for this run. Each layer says only what it changes.

```python
from dataclasses import dataclass, fields, replace, asdict

@dataclass(frozen=True)
class Config:
    net: str = "mlp"
    width: int = 64
    rate: float = 0.1
    seed: int = 0

EXPERIMENTS = {"big": {"width": 512, "rate": 0.03}}

def read(words):
    c, kind = Config(), {f.name: f.type for f in fields(Config)}
    for w in words:
        k, v = w.split("=")
        if k == "experiment": c = replace(c, **EXPERIMENTS[v]); continue
        if k not in kind: raise SystemExit(f"no setting {k!r}; there are {', '.join(kind)}")
        c = replace(c, **{k: kind[k](v)})
    return c

print(asdict(read("experiment=big rate=0.01".split())))
try: read(["lerning_rate=0.5"])
except SystemExit as e: print(e)
```
```text
{'net': 'mlp', 'width': 512, 'rate': 0.01, 'seed': 0}
no setting 'lerning_rate'; there are net, width, rate, seed
```

The second half is the important one. Many programs accept the misspelt word, ignore it and train for a night with the default.

## Hydra

Hydra does this for real projects. You keep a folder of small files, such as `net/mlp.yaml` and `net/vit.yaml`, and choose with `net=vit`. It writes the complete settings beside each run. And it starts a run for every combination, which is a gift and a trap.

<div class="lab" data-lab="sweep"></div>

James Bergstra and Yoshua Bengio showed in 2012 why drawing settings at random is usually better than a grid. Mostly only one or two of the settings matter. A grid of 4 × 4 × 4 tries 64 runs and only four values of the one that counts. Sixty-four random runs try 64.

## The small language

Settings files like to grow: first a reference, `${width}`, then sums, then conditions. The book calls a small language with rules an **interpreter**, and it is a pattern to keep away from until you really need it. A reference is fine. For more, use Python itself, which has a debugger. To turn text into values, use `ast.literal_eval`, which reads numbers, texts and lists and never runs anything.

## Leave it when

There are three values: use arguments. And do not make everything a setting. Each one is a promise that all its values work together with all the others.

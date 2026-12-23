---
sw: memento
title: Checkpoint
tease: Everything you need to come back to exactly here.
dek: Save the whole state together, in one step, often enough. And test the way back.
quiz:
  - { q: "Name five things a checkpoint needs besides the weights.", a: "Optimizer, schedule, step, random states, and the position in the data." }
  - { q: "Why write to a second file and then rename?", a: "If the machine dies in the middle, the old checkpoint is still whole." }
  - { q: "How do you know that a checkpoint is complete?", a: "Train ten steps. Then train five, save, load, train five. Both must give the same weights." }
ten: "In a video game you save before the big monster. It is not enough to save where you stand. The game must also remember your lives, your keys and which doors are open. If one is missing, you come back into a different game."
try: "Play a board game halfway, then write down everything someone would need to continue it tomorrow. Clear the board and build it up again from your notes. Did you forget something?"
src: [gof, young, llama3, torch-save, torch-cve]
---
Meta trained its largest Llama 3 on 16,384 graphics cards for 54 days. In that time there were 419 unexpected interruptions, about one every three hours. At that size a checkpoint is not a precaution. It is how one gets to the end.

<div class="lab" data-lab="often"></div>

## The cut

The 1994 book calls it a memento: a thing hands out a record of its inner state and can take it back later. Nobody else needs to know what is in it. In PyTorch it is `state_dict()`, and nearly everything has one.

The hard part is to forget nothing. So test it.

```python
import os, torch, torch.nn as nn

class Run:
    def __init__(self):
        torch.manual_seed(0)
        self.net = nn.Sequential(nn.Linear(8, 16), nn.Dropout(0.5), nn.Linear(16, 1))
        self.opt = torch.optim.Adam(self.net.parameters(), lr=0.01)
        self.step = 0
    def train(self, n):
        for _ in range(n):
            x = torch.randn(32, 8)
            self.opt.zero_grad(); ((self.net(x) - x.sum(1, keepdim=True)) ** 2).mean().backward(); self.opt.step(); self.step += 1
    def save(self, path):
        torch.save({"net": self.net.state_dict(), "opt": self.opt.state_dict(), "step": self.step, "rng": torch.get_rng_state()}, path + ".tmp")
        os.replace(path + ".tmp", path)                 # all of it, or the old one
    def load(self, path, skip=()):
        s = torch.load(path, weights_only=True)
        self.net.load_state_dict(s["net"]); self.step = s["step"]
        if "opt" not in skip: self.opt.load_state_dict(s["opt"])
        if "rng" not in skip: torch.set_rng_state(s["rng"])

whole = Run(); whole.train(100)
half = Run(); half.train(50); half.save("c.pt")
for skip in ((), ("opt",), ("rng",)):
    r = Run(); r.load("c.pt", skip); r.train(50)
    d = max((a - b).abs().max().item() for a, b in zip(r.net.parameters(), whole.net.parameters()))
    print(f"without {skip[0]:4}" if skip else "complete    ", f"largest difference {d:.3g}")
```
```text
complete     largest difference 0
without opt  largest difference 0.097
without rng  largest difference 0.14
```

A complete checkpoint gives back the same numbers to the last digit. Leave out the optimizer and it goes on, but it is another run.

## How often

The lab uses a rule from 1974. Save too often and you only save. Save too rarely and you repeat hours. The best interval is the root of twice the saving time times the time between failures. With one failure every three hours and three minutes per save, that is every 33 minutes.<!--n:C.best(180,3)=33-->

Large runs save without stopping: they copy the state to ordinary memory and write it to disk in the background.

## Old files are strangers

A `.pt` file can contain code that runs when it is loaded. Since PyTorch 2.6, `weights_only=True` is the default, and in 2025 a hole was found even there, closed in 2.6. For files from others use **safetensors**, a format that cannot contain code.

## Leave it when

The work takes a minute. Do it again.

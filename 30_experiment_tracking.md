---
sw: record
title: Run record
tease: So that the good result of March can be made again.
dek: Each run writes down what went in and what came out, by itself, before anybody can forget.
quiz:
  - { q: "Which six things should every run record?", a: "Settings, results, code version, data version, seed, and time and machine." }
  - { q: "Why must it happen without anybody doing it?", a: "Because the run that matters is the one where you were in a hurry." }
  - { q: "The code had changes that were not committed. What do you save?", a: "The commit and the difference. Without the difference the commit is misleading." }
ten: "A cook who tries a new soup every day writes a card each time: what went in, how long, how it tasted. When a guest asks for “the one from March”, there is a card. Without cards there is only a nice memory."
try: "Mix three drinks and write a card for each. Let someone taste. Can another person make the winner from your card alone?"
src: [mlflow-docs, trackio, wandb-docs, dvc, forde]
---
“It was 94 percent in March.” With which data? Which learning rate? Was that before the bug? The run is still there as a number in a chat.

<div class="lab" data-lab="whichrun"></div>

## The cut

Between a run and the memory of it. The smallest version is one line in a file for each run, and it will serve you for years.

```python
import hashlib, json, subprocess, sys, time
from contextlib import contextmanager
from pathlib import Path

def sh(c): return subprocess.run(c, shell=True, capture_output=True, text=True).stdout.strip()

@contextmanager
def recorded(settings, data):
    r = {"settings": settings, "commit": sh("git rev-parse --short HEAD") or "none", "uncommitted": bool(sh("git status --porcelain")),
         "data": hashlib.sha256(Path(data).read_bytes()).hexdigest()[:8], "python": sys.version.split()[0], "state": "running", "results": {}}
    t = time.time()
    try: yield r["results"]; r["state"] = "finished"
    except BaseException as e: r["state"] = f"failed: {type(e).__name__}"; raise
    finally:
        r["seconds"] = round(time.time() - t)
        with open("runs.jsonl", "a") as f: f.write(json.dumps(r) + "\n")

sh("git init . && git commit --allow-empty -m start"); Path("digits.csv").write_text("1,2,3\n")
for rate in (0.1, 0.01, 0):
    try:
        with recorded({"rate": rate, "seed": 0}, "digits.csv") as out: out["right"] = round(0.9 - 0.001 / rate, 3)
    except ZeroDivisionError: pass

for l in map(json.loads, open("runs.jsonl")): print(l["settings"], l["data"], l["uncommitted"], l["state"], l["results"])
```
```text
{'rate': 0.1, 'seed': 0} 7a8988e9 True finished {'right': 0.89}
{'rate': 0.01, 'seed': 0} 7a8988e9 True finished {'right': 0.8}
{'rate': 0, 'seed': 0} 7a8988e9 True failed: ZeroDivisionError {}
```

The failed run is in the list too. That a setting does not work is a result, and without the line somebody will try it again.

## Tools

| | Good for |
|---|---|
| a file like above | one person |
| **Trackio** | a small free page on your own machine, with the calls of Weights & Biases |
| **MLflow** | a team that hosts it itself, and a register of models |
| **Weights & Biases** | comparing many runs with others, as a paid service |

All of them do the same: start, log, finish. Put a small [adapter](10_adapter_bridge.md) of your own between, with three functions, and you can change your mind.

## What no tool does

It cannot tell you *why* you started a run. Add one field for a sentence, such as “is the wider net better with less data?” In half a year it is worth more than all the curves.

## Leave it when

Never quite. For a quick look one line is enough. But one line it should be.

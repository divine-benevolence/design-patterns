---
sw: command
title: Command
tease: Turn “do it” into a thing you can keep.
dek: Write down what should be done as an object. Then it can wait, travel, be repeated and be undone.
quiz:
  - { q: "What can you do with a command that you cannot do with a function call?", a: "Store it, print it, send it to another machine, put it in a queue, undo it or run it again tomorrow." }
  - { q: "Why does a new command after an undo empty the redo list?", a: "The undone steps belonged to another past. Applied to the new state, they could mean something else." }
  - { q: "Where does a language model produce commands?", a: "In tool calls. It writes what should be done, and your program decides whether to do it." }
ten: "If you shout “pass the salt!”, the wish is gone once it is said. If you write it on a note, the note can wait, it can be handed on, and later you can read what was wished. A command is a note like that."
try: "Play a drawing game by notes only: “draw a circle at the top”, “colour it red”. Then hand in a note “undo the last one”. What must the drawer remember?"
src: [gof, slurm, torch-cuda-sem, mcp26]
---
You call `resize(64)` and it is done, now, here, once. But the work should wait until the graphics card is free. Or run on another machine. Or be undone. A call cannot do that, because a call is gone as soon as it is made.

<div class="lab" data-lab="undo"></div>

## The cut

Separate the asking from the doing. A small frozen dataclass says what is wanted.

```python
from dataclasses import dataclass, asdict
import json

@dataclass(frozen=True)
class SetValue:
    key: str
    new: object
    old: object = None
    def run(self, s):  s[self.key] = self.new
    def undo(self, s): s.pop(self.key) if self.old is None else s.__setitem__(self.key, self.old)

class History:
    def __init__(self, state): self.s, self.done, self.undone = state, [], []
    def set(self, key, new):
        c = SetValue(key, new, self.s.get(key))
        c.run(self.s); self.done.append(c); self.undone.clear()
    def undo(self): c = self.done.pop(); c.undo(self.s); self.undone.append(c)
    def redo(self): c = self.undone.pop(); c.run(self.s); self.done.append(c)

h = History({"rate": 0.1})
h.set("rate", 0.01); h.set("width", 64); print(h.s)
h.undo(); h.undo(); print(h.s)
h.redo(); print(h.s)
print(json.dumps([asdict(c) for c in h.done]))          # a log, and a way to send it
```
```text
{'rate': 0.01, 'width': 64}
{'rate': 0.1}
{'rate': 0.01}
[{"key": "rate", "new": 0.01, "old": 0.1}]
```

## Where you meet it

**On a cluster.** `sbatch train.sh` does not run your program. It hands in a note, and the scheduler runs it when there is room.

**On a graphics card.** `a @ b` returns before the product exists. PyTorch put a command into the queue of the card and went on. That is why timing without `torch.cuda.synchronize()` measures the writing of notes.

**With language models.** A model that wants to use a tool writes a command: a name and arguments as JSON. Nothing has happened yet. Your program can check it, ask a person, refuse, or run it. This gap between wish and deed is the most useful safety device in the whole business.

## Leave it when

Nobody will ever wait, repeat, log or undo. And think before you promise undo: some things cannot be undone, such as a sent letter. The honest command for these asks first.

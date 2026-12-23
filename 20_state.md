---
sw: state
title: State
tease: What is allowed depends on where you are.
dek: Write down the stages and the steps between them in one table. Everything else is refused.
quiz:
  - { q: "What is the smell that calls for this pattern?", a: "Several true-or-false flags of which some combinations make no sense." }
  - { q: "Why keep the allowed steps in a table?", a: "You can read it, draw it and test it, and there is one place that says no." }
  - { q: "Which two states does every PyTorch module have?", a: "Training and evaluation, switched by train() and eval()." }
ten: "A traffic light is red, green or yellow. It never jumps from green to red without yellow. Whoever built it wrote down which colour may follow which. So it can never show something silly."
try: "Draw a map of your morning: asleep, awake, dressed, fed, out. Draw arrows for what may follow what. Can you get from asleep to out?"
src: [gof, harel, mlflow-registry, torch-modes]
---
A model has the flags `trained`, `tested`, `live`, `retired`. Four switches make 16 combinations, and five of them mean something. The other eleven are accidents that wait: live but never tested, retired and still answering.

<div class="lab" data-lab="stages"></div>

## The cut

One value instead of four, and a table of allowed steps.

```python
from enum import Enum

class Stage(Enum): DRAFT, TRAINED, TESTED, LIVE, RETIRED = "draft trained tested live retired".split()
S = Stage
STEPS = {(S.DRAFT, "train"): S.TRAINED, (S.TRAINED, "test"): S.TESTED, (S.TESTED, "release"): S.LIVE,
         (S.TESTED, "reject"): S.DRAFT, (S.LIVE, "withdraw"): S.TESTED, (S.LIVE, "replace"): S.RETIRED}

class Model:
    stage, past = S.DRAFT, ()
    def do(self, step):
        to = STEPS.get((self.stage, step))
        if to is None:
            can = [s for (a, s) in STEPS if a is self.stage]
            raise ValueError(f"cannot {step} a {self.stage.value} model; possible: {', '.join(can) or 'nothing'}")
        self.past += (step,); self.stage = to

m = Model()
m.do("train")
try: m.do("release")
except ValueError as e: print(e)
for s in ("test", "release", "withdraw", "release", "replace"): m.do(s)
print(m.stage.value, m.past)

reach, new = {S.DRAFT}, {S.DRAFT}                      # because it is a table, a program can check it
while new: new = {b for (a, _), b in STEPS.items() if a in new} - reach; reach |= new
print("every stage can be reached:", reach == set(Stage))
```
```text
cannot release a trained model; possible: test
retired ('train', 'test', 'release', 'withdraw', 'release', 'replace')
every stage can be reached: True
```

No sentence in the program says “never release an untested model”. It is simply not in the table.

MLflow used to have fixed stages such as *Staging* and *Production* in its model registry. They are deprecated now in favour of free labels, called aliases, since every company has other stages. The table is yours to write.

## The state you forget

Every PyTorch network is in training or in evaluation mode. Dropout and batch normalisation behave differently in each. Forget `model.eval()`, and the answers change from call to call.

## Leave it when

There are two states and one switch. The version in the book, one class for each state, pays only when the *behaviour* in each state is large. A table is enough surprisingly often.

---
sw: dag
title: Pipeline
tease: Steps with names, so that only what changed runs again.
dek: Give each step named inputs and outputs. Then the program can see what depends on what, and leave the rest alone.
quiz:
  - { q: "How does the program know that a step can be skipped?", a: "The fingerprint of its inputs, its code and its settings is the same as last time." }
  - { q: "What breaks this?", a: "A step that reads something it did not name, such as another file, the clock or an environment variable." }
  - { q: "Why must the arrows never go in a circle?", a: "Then no step could be the first." }
ten: "If you bake a cake and only the icing went wrong, you do not bake a new cake. You make new icing. But if the flour was bad, everything must be done again. A pipeline knows which is icing and which is flour."
try: "Draw the steps of a pizza with arrows. Now the cheese has changed. Cross out everything that can stay."
src: [sculley, make, dvc, airflow, dagster]
---
Clean the photos, join the labels, split, train, test, write the report. Somebody corrects three labels. Does the cleaning have to run again? In a single script nobody can say, so everything runs, three hours and twenty minutes.

<div class="lab" data-lab="reruns"></div>

## The cut

Between steps, with the result kept. Each step says what it reads and what it writes. Together the steps form a graph without circles, and the graph decides the order and what may be skipped. The program `make` has done this for compiling since 1976.

```python
import hashlib, json

class Pipeline:
    def __init__(self): self.steps, self.kept, self.ran = {}, {}, []
    def step(self, *needs):
        def add(f): self.steps[f.__name__] = (f, needs); return f
        return add
    def get(self, name, sources):
        if name in sources: return sources[name], hashlib.md5(json.dumps(sources[name]).encode()).hexdigest()
        f, needs = self.steps[name]
        got = [self.get(n, sources) for n in needs]
        mark = hashlib.md5((f.__code__.co_code.hex() + "".join(m for _, m in got)).encode()).hexdigest()
        if mark not in self.kept:
            self.ran.append(name)
            self.kept[mark] = f(*(v for v, _ in got))
        return self.kept[mark], mark

p = Pipeline()
@p.step("photos")
def clean(ph): return [x / 10 for x in ph]
@p.step("clean", "labels")
def pairs(c, l): return list(zip(c, l))
@p.step("pairs")
def train(ps): return sum(x for x, l in ps if l) / sum(l for _, l in ps)

src = {"photos": [10, 20, 60], "labels": [0, 0, 1]}
for change in ({}, {}, {"labels": [0, 1, 1]}, {"photos": [10, 20, 90]}):
    src |= change; p.ran = []
    print(f"{str(change):24} result {p.get('train', src)[0]:.1f}  ran: {', '.join(p.ran) or 'nothing'}")
```
```text
{}                       result 6.0  ran: clean, pairs, train
{}                       result 6.0  ran: nothing
{'labels': [0, 1, 1]}    result 4.0  ran: pairs, train
{'photos': [10, 20, 90]} result 5.5  ran: clean, pairs, train
```

The fingerprint of a step contains its own code and the fingerprints of what it read. So a change travels down the arrows and no further.

## Tools

**DVC** keeps such a graph in a file beside your code and is good for one project. **Airflow** and **Dagster** run graphs on a schedule, on several machines, with a page that shows what failed. In Dagster you describe the *results* you want to have rather than the steps, which fits data well.

The [Software guide](https://divine-benevolence.github.io/software/) covers checking the data itself.

## Leave it when

It takes a minute. A script that always runs everything is easier to trust than any clever skipping. And if you do skip, have a switch that skips nothing, and use it before you publish a number.

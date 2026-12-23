---
sw: di
title: Dependency injection
tease: Hand it in. The largest idea with the smallest code.
dek: A function should be given what it needs and not go and fetch it. Then you can test it, move it and reuse it.
quiz:
  - { q: "What is the pattern in one sentence?", a: "Pass things in as arguments instead of creating or fetching them inside." }
  - { q: "Where should all the parts be made and joined?", a: "In one place at the start of the program, often main. The rest only receives." }
  - { q: "Name three things that are hidden dependencies though they look harmless.", a: "The clock, chance and files. Hand in the time, a random generator and a path." }
ten: "Imagine a cook who runs to the garden in the middle of cooking to pick a tomato. If it rains there is no soup. Another cook says: “Bring me tomatoes and I will make soup.” It does not matter where they come from. And you can practise with plastic ones."
try: "Write a recipe that begins with a list of everything needed. Then hide one ingredient in the middle of the text. Give it to a friend and see what happens."
src: [fowler-di, fastapi-depends, py-random]
---
A trainer opens its own log on a web service, asks the clock for the time and draws random numbers. Now try to test one line of it. You need an account, the internet and luck.

<div class="lab" data-lab="inject"></div>

## The cut

Move the needs into the arguments. That is the entire pattern.

```python
import random

class Trainer:
    def __init__(self, step, log, rng):        # everything it leans on is on this line
        self.step, self.log, self.rng = step, log, rng
    def run(self, data, epochs):
        for e in range(epochs):
            order = self.rng.sample(data, len(data))
            self.log({"epoch": e, "loss": sum(self.step(x) for x in order) / len(data)})

# in the real program: Trainer(step=model.step, log=web_service.log, rng=random.Random())
# in a test:
seen = []
Trainer(step=lambda x: x * 2, log=seen.append, rng=random.Random(0)).run([1, 2, 3], epochs=2)
assert [s["loss"] for s in seen] == [4.0, 4.0]
print("tested without a network, an account or a graphics card:", seen)
```
```text
tested without a network, an account or a graphics card: [{'epoch': 0, 'loss': 4.0}, {'epoch': 1, 'loss': 4.0}]
```

`seen.append` is a complete log for a test. No library for “mocks” is needed when things are handed in.

## One place that knows everything

Somewhere the real parts must be made and joined. Let that be one short function at the start, usually `main`. It is the only place that knows both the trainer and the web service. Everything else becomes simple because that one place is dull.

Frameworks can do the joining for you. In FastAPI an argument declared with `Depends(get_model)` is made and handed in for each request, and a test replaces it with one line. In pytest a fixture is the same idea: name it as an argument and it is there.

## How far to go

Hand in what is slow, far away, random, or different in a test. Do not hand in `math.sqrt`. If a function ends up with eleven arguments, the fault is not the pattern: it does too much, and the list has only made it visible.

<div class="callout" markdown="1">
**If you learn one pattern from this book, take this one.** Strategy, observer, adapter and most others are special cases of it: something handed in, that fits an outline.
</div>

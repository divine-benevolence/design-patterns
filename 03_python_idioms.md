---
sw: iterator
title: What Python gives you
tease: Patterns that are already a word in the language.
dek: Several of the 23 exist because C++ of 1994 lacked something. In Python you often write one line.
quiz:
  - { q: "Why is a strategy often just a function in Python?", a: "Functions are objects. They can be passed, stored and returned, so no class is needed to carry one." }
  - { q: "What does a with block promise?", a: "That the closing part runs, also when an error happened in between." }
  - { q: "When is the class still better than the function?", a: "When the thing has settings, remembers something, or has to do more than one thing." }
ten: "Some recipes begin with “first build an oven”. If your kitchen has an oven, you skip that page. Python’s kitchen is well equipped, so many old recipes become very short."
try: "Write down how you make a sandwich, step by step. Then write it for somebody who already has sliced bread. Which steps are gone?"
src: [norvig, pep318, pep343, py-functools, fluent]
---
In 1996 Peter Norvig went through the 23 patterns and found that 16 of them become simpler or disappear in a language where functions and classes are ordinary values. Python is such a language. So before you build a pattern from a book, look at what lies in the drawer.

<div class="lab" data-lab="idiom"></div>

## Five things in the drawer

Here they are at work together, on one small job.

```python
from contextlib import contextmanager
from dataclasses import dataclass, replace
from functools import partial, wraps

@dataclass(frozen=True)                       # a value with names, that nobody can change
class Settings:
    rate: float = 0.1
    steps: int = 3

def noisy(f):                                 # a decorator: the same function, and something around it
    @wraps(f)
    def inner(*a, **k):
        out = f(*a, **k)
        print(f"  {f.__name__} -> {out:.3f}")
        return out
    return inner

@contextmanager                               # opened, used, and surely closed
def section(name):
    print("open ", name)
    try: yield
    finally: print("close", name)

@noisy
def step(x, rate): return x - rate * 2 * x    # one step downhill on x squared

def path(x, s, step):                         # a generator: one value at a time
    for _ in range(s.steps):
        x = step(x)
        yield x

s = replace(Settings(), rate=0.25)
with section("descent"):
    last = list(path(8.0, s, partial(step, rate=s.rate)))[-1]
print(last)
```
```text
open  descent
  step -> 4.000
  step -> 2.000
  step -> 1.000
close descent
1.0
```

| In the drawer | Replaces | Take a class instead when |
|---|---|---|
| function as an argument | Strategy, Command | it has settings or must be undone |
| `@decorator` | Decorator for functions | it wraps an object with many methods |
| `with` | cleaning up by hand | never |
| `yield` | Iterator | you must go back or jump |
| module | Singleton | you need two of them in a test |
| `Protocol` | base classes that only list methods | you want to share code too |

## Cleverness has a price

Metaclasses, descriptors and `__getattr__` can do nearly anything. They also hide where things happen, and your colleague searches for an attribute that is written nowhere. A good order is: a function, then a dataclass, then a class, then a base class. Go one step further only when the last one hurts.

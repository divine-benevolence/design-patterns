---
sw: template
title: Five rules for good seams
tease: What makes one cut better than another.
dek: The five SOLID principles, said in ordinary words and shown on one small trainer.
hero: sockets
quiz:
  - { q: "What does “open for extension, closed for modification” ask of you?", a: "That something new can be added as a new piece, without opening finished pieces." }
  - { q: "A subclass raises NotImplementedError in fit. Which rule is broken?", a: "Substitution. Code that was promised a model cannot use this one." }
  - { q: "What is the difference between dependency inversion and dependency injection?", a: "Inversion is the rule: lean on an outline, not on a concrete thing. Injection is a way to follow it: hand the thing in." }
ten: "Think of a wall socket. The house does not know if you will plug in a lamp or a radio. The lamp does not know which house it is in. Both only know the shape of the plug. The five rules help you to make good sockets in a program."
try: "Find three things at home that fit each other although different companies made them. What did they have to agree on?"
src: [martin, liskov, pep544, py-abc]
---
Patterns say where to cut. These five rules say whether the cut is good. Robert Martin collected them around 2000, and the initials spell SOLID. The words are stiff. The ideas are not.

| Rule | In ordinary words | You notice it is broken when |
|---|---|---|
| Single responsibility | One piece, one reason to change | A new mail server means opening the trainer |
| Open–closed | Add a piece, do not open one | Each new loss edits the same `if` |
| Liskov substitution | A stand-in must be able to stand in | `raise NotImplementedError` |
| Interface segregation | Ask for little | You must write six methods to use one |
| Dependency inversion | Lean on the outline, not on the thing | The program does not start without one web service |

<div class="lab" data-lab="five"></div>

## An outline in Python

An outline says what something can do and not what it is. In Python you write it as a `Protocol`. Nothing has to inherit from it. If the methods are there, it fits.

```python
from typing import Protocol, runtime_checkable

@runtime_checkable
class Model(Protocol):
    def fit(self, x, y): ...
    def predict(self, x): ...

class Mean:                                   # knows nothing about Model
    def fit(self, x, y): self.m = sum(y) / len(y)
    def predict(self, x): return [self.m] * len(x)

def error(model: Model, x, y):
    model.fit(x, y)
    return sum(abs(a - b) for a, b in zip(model.predict(x), y)) / len(y)

print(isinstance(Mean(), Model), error(Mean(), [1, 2, 3], [2.0, 4.0, 9.0]))

from sklearn.linear_model import LinearRegression
print(isinstance(LinearRegression(), Model))   # written by strangers, fits all the same
```
```text
True 2.6666666666666665
True
```

`isinstance` looks only at the names of the methods, not at their arguments. A type checker looks at both.

## The one that people miss

Barbara Liskov’s rule is about behaviour. A subclass may have all the right methods and still break the program: it raises where the parent answered, wants more than the parent wanted, or returns milliseconds where seconds were promised. No tool finds all of this. A test does. Write one set of tests for the outline and run it on every piece that claims to fit.

<div class="callout caveat" markdown="1">
**Rules can be overdone.** Follow all five to the letter and a script of 40 lines becomes 14 files. They are answers to the question “why was this change so hard?” If no change was hard, there is no question.
</div>

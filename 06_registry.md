---
sw: registry
title: Registry and singleton
tease: From a word in a file to a class. And why “only one” is a trap.
dek: A registry connects names with things, so that new things can be added without opening the old file.
quiz:
  - { q: "Why is a registered class sometimes missing?", a: "Its file was never imported, so the line that registers it never ran." }
  - { q: "How does a registry differ from a factory?", a: "The factory knows its kinds. The registry does not: the kinds announce themselves." }
  - { q: "What is wrong with a singleton in tests?", a: "What one test leaves in it is still there for the next one, so the result depends on the order." }
ten: "Think of the coat hooks at school, each with a name above it. The teacher does not have to know all the coats. A new child gets a hook, hangs up a coat, and it can be found by name. If nobody has hung it up yet, the hook is empty, even if the coat exists at home."
try: "Make five labels and stick them on five boxes. Let someone put things in without telling you. Ask for them by label only."
src: [gof, timm, hydra-docs, entry-points, py-import]
---
The settings file says `model: cnn`. The code needs a class. A [factory](04_factory.md) with a growing `if` can do it, but then everyone who adds a network edits the same file, and people outside your project cannot add one at all.

## The cut

A dictionary, and a small decorator that puts things in.

```python
class Registry(dict):
    def add(self, name):
        def hang(thing):
            if name in self: raise KeyError(f"{name!r} is taken by {self[name].__name__}")
            self[name] = thing
            return thing
        return hang
    def __missing__(self, name):
        from difflib import get_close_matches as near
        hint = near(name, self, 1)
        raise KeyError(f"no {name!r}" + (f", did you mean {hint[0]!r}?" if hint else "") + f" There are: {', '.join(sorted(self))}")

LOSSES = Registry()

@LOSSES.add("squared")
def squared(r): return r * r

@LOSSES.add("absolute")
def absolute(r): return abs(r)

settings = {"loss": "absolute"}                # comes from a file
print(LOSSES[settings["loss"]](-3))
try: LOSSES["sqared"]
except KeyError as e: print(e.args[0])
```
```text
3
no 'sqared', did you mean 'squared'? There are: absolute, squared
```

Twelve lines. timm keeps more than a thousand vision models this way, Hydra finds its options so, and pytest its plugins. For plugins from *other* packages Python has **entry points**: a package lists its things in `pyproject.toml`, and yours can find them without importing it first.

<div class="lab" data-lab="names"></div>

## Only one: the singleton

Some things should exist once: a log, a connection, a table of settings. The book of 1994 has a pattern for it. In Python a module already behaves so. It is loaded once, and everybody who imports it gets the same one.

```python
import sys, pathlib
sys.path.insert(0, ".")
pathlib.Path("counter.py").write_text("n = 0\nprint('loading')\n")

import counter as a
import counter as b
a.n += 1
print(b.n, a is b)

def test_fresh_start(): return a.n == 0        # passes alone, fails after anyone else
print("a test that expects a fresh start:", test_fresh_start())
```
```text
loading
1 True
a test that expects a fresh start: False
```

<div class="callout caveat" markdown="1">
**A singleton is a global variable in a suit.** Every function that uses it depends on it, and no function says so. Make one at the start of the program and hand it to those who need it. Then there is still only one, and tests can have their own. That is [dependency injection](08_dependency_injection.md).
</div>

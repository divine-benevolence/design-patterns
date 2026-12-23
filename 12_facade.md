---
sw: facade
title: Facade
tease: One plain door in front of a complicated house.
dek: Most people want one ordinary thing. Give them one call for it, and leave the back door open for the rest.
quiz:
  - { q: "Does a facade take anything away?", a: "It should not. The parts behind it stay reachable for those who need them." }
  - { q: "What makes a good default?", a: "It is right for most people, and it is written down so that the others can see it." }
  - { q: "How does a facade differ from an adapter?", a: "An adapter makes one thing fit another. A facade makes many things look like one simple thing." }
ten: "A washing machine has a pump, a heater, a motor and a small computer. You see one button. Someone thought about what most people want on most days. A repairer can still open the back."
try: "Draw the front of a machine that makes breakfast. You may use only two buttons and one dial. What do they do?"
src: [gof, hf-pipeline, ousterhout, keras-fit]
---
To read a handwritten note, a person must load the picture, find the lines, choose a model, move it to a device, clean up the text and handle errors. Six parts, each with its own manual. Most people want to read one note.

<div class="lab" data-lab="door"></div>

## The cut

One function with defaults that are right for most, and options for what people often change.

```python
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

def digit_reader(model=None, test_share=0.25, seed=0):
    """A reader of 8x8 digits, and how often it is right on digits it has not seen."""
    X, y = load_digits(return_X_y=True)
    a, b, ya, yb = train_test_split(X, y, test_size=test_share, random_state=seed, stratify=y)
    reader = make_pipeline(StandardScaler(), model or SVC()).fit(a, ya)
    return reader, round(reader.score(b, yb), 3)

reader, right = digit_reader()                     # most people
print(right)
from sklearn.neighbors import KNeighborsClassifier
print(digit_reader(KNeighborsClassifier(3))[1])    # some people
print([name for name, _ in reader.steps])          # the parts are still there
```
```text
0.982
0.982
['standardscaler', 'svc']
```

`pipeline("summarization")` in Transformers works like that, and so does `model.fit` in Keras. Each hides a hundred decisions, and each lets you go one level deeper without starting again.

## Three levels

A good library is a house with three doors.

1. **One line** for the usual case.
2. **Options** for what people often change.
3. **The parts**, documented and usable alone.

Many libraries have the first and the third and nothing between them. Then the day you need one small change is the day you rewrite everything.

## Depth is what counts

John Ousterhout measures a module by comparing what it does with what you must know to use it. A good facade does much and asks little. One that merely passes six arguments on to six parts has added a door and no house.

## Leave it when

There are two parts, or everybody who comes needs the parts anyway. And watch the defaults: a hidden choice, such as silently cutting off long texts, is the kind of thing people must be told.

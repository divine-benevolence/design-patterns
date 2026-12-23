---
sw: prototype
title: Prototype and pool
tease: Copying well, and lending instead of making.
dek: Two ways to avoid building from scratch. Copy a good one, or hand out one that is already there.
quiz:
  - { q: "What does a shallow copy share with the original?", a: "Everything inside it: lists, tensors, other objects. Only the outer shell is new." }
  - { q: "Why does an averaged copy of a network need deepcopy?", a: "Its weights must not be the same tensors, or it would always equal the original." }
  - { q: "What must happen before something goes back into a pool?", a: "It must be cleaned, or the next user finds what the last one left." }
ten: "A photocopy of a drawing is a real copy. You can scribble on it and the drawing stays clean. But if two of you hold the same sheet, there is only one drawing. Programs mix this up all the time. A pool is something else: it is the box of scissors in class. You take a pair, use it and put it back."
try: "Write a list on paper. Make a copy, and also give somebody a note that says “see the list on the table”. Now change the list. Which of the two is out of date?"
src: [gof, py-copy, meanteacher, torch-cuda-mem, py-futures]
---
## Copying

Many training recipes keep a second network: a teacher whose weights are a slow average of the student’s. It starts as a copy. If the copy is a wrong one, nothing crashes and the recipe quietly does nothing.

<div class="lab" data-lab="copies"></div>

```python
import copy, torch, torch.nn as nn
torch.manual_seed(0)
student = nn.Linear(3, 1)
alias, shallow, teacher = student, copy.copy(student), copy.deepcopy(student).requires_grad_(False)

with torch.no_grad(): student.weight += 1.0                       # one step of training
same = lambda m: torch.equal(m.weight, student.weight)
print("alias", same(alias), " shallow", same(shallow), " deep", same(teacher))

with torch.no_grad():                                             # the teacher follows slowly
    for t, s in zip(teacher.parameters(), student.parameters()): t.lerp_(s, 0.1)
print("teacher moved by", round((teacher.weight - (student.weight - 1)).mean().item(), 3))
```
```text
alias True  shallow True  deep False
teacher moved by 0.1
```

Starting from a pretrained model is the same pattern on a large scale. Nobody builds the features of a vision model again. You copy a good one and change its head.

## Lending

Starting a process, opening a connection or asking a graphics card for memory is slow. A **pool** makes a few of them and lends them out.

<figure class="plate" data-fig="poolf"><figcaption>Three jobs of one tick each. Making the tool takes three ticks. Above, each job makes its own. Below, two are made once, and there is time left for more jobs.</figcaption></figure>

```python
from concurrent.futures import ThreadPoolExecutor
import threading

def job(i): return i * i, threading.current_thread().name

with ThreadPoolExecutor(max_workers=3) as pool:
    done = list(pool.map(job, range(200)))
print(len(done), "jobs by at most 3 threads:", len({name for _, name in done}) <= 3)
```
```text
200 jobs by at most 3 threads: True
```

PyTorch keeps a pool of graphics memory. This is why `nvidia-smi` shows memory as used after you have deleted your tensors: it is free, but in PyTorch’s pool and not the card’s. `torch.cuda.memory_allocated()` and `memory_reserved()` show the two numbers.

## Leave it when

Making one is quick and clear. A pool brings questions: how many, who cleans, what if all are out, what if one is broken? For ordinary Python objects it is slower than making new ones.

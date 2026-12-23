---
sw: iterator
title: Iterator
tease: One after the other, without holding them all.
dek: The loop asks for the next one. Where it comes from, and whether there are ten or ten billion, is not its business.
quiz:
  - { q: "What does yield do?", a: "It hands out one value and pauses. At the next request it goes on from there." }
  - { q: "Why does a generator give nothing the second time?", a: "It has been used up. Make a new one, or write a class whose __iter__ starts afresh." }
  - { q: "Several workers read the same stream. What goes wrong?", a: "Each reads everything, so every example comes once per worker, unless each takes only its share." }
ten: "You do not carry the whole library home to read one book after another. You take one, bring it back and take the next. You need only room for one book, even if the library has a million."
try: "Count to one hundred with a friend. You may only say a number when your friend says “next”. How much do you have to remember?"
src: [gof, pep255, torch-data, webdataset]
---
`lines = open("all_text.txt").readlines()`. With a small file that is fine. With 400 GB the program dies before it has done any work.

<div class="lab" data-lab="stitch"></div>

## The cut

Between having everything and having the next one. In Python the word is `yield`.

```python
from itertools import islice

def numbers():                                  # a file that never ends
    n = 0
    while True: n += 1; yield f" {n} "

def cleaned(lines):
    for l in lines: yield int(l.strip())

def groups(items, size):
    while g := list(islice(items, size)): yield g

print(list(islice(groups(cleaned(numbers()), 4), 3)))

squares = (x * x for x in range(3))
print(sum(squares), sum(squares))               # the second time it is empty
```
```text
[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]
5 0
```

Three small stages, an endless source, and never more than four numbers in memory.

## Mixing a stream

Training wants a random order. A stream has only one direction. The usual trick is a drawer: fill it with some thousand items, always hand out a random one, and put the next one from the stream in its place.

```python
import random

def shuffled(items, drawer, rng):
    box = []
    for x in items:
        if len(box) < drawer: box.append(x); continue
        i = rng.randrange(drawer); box[i], x = x, box[i]
        yield x
    rng.shuffle(box); yield from box

def moved(d):                                    # how far does an item travel, on average?
    out = list(shuffled(range(10_000), d, random.Random(0)))
    return round(sum(abs(i - x) for i, x in enumerate(out)) / len(out))
print({d: moved(d) for d in (10, 100, 1000)}, " a full shuffle:", round(10_000 / 3))
```
```text
{10: 7, 100: 73, 1000: 689}  a full shuffle: 3333
```

A small drawer mixes only neighbours. If your files are sorted by class, the network sees cats all morning and dogs all afternoon. So shuffle the *files* too, and spread the classes when you write them.

`DataLoader` with an `IterableDataset` has one more trap. With four workers, each of them reads the whole stream, and every example arrives four times. Ask `get_worker_info()` which worker you are and take your share.

## Leave it when

It fits in memory and you want to jump about, sort, or go through it twice. A list is a fine thing.

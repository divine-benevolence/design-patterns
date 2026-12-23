---
sw: strategy
title: Why cut at all
tease: What a pattern is, and when it pays.
dek: A pattern tells you where to cut, so that the next change touches one piece and leaves the rest alone.
hero: seam
quiz:
  - { q: "What is the question behind every pattern?", a: "What will change, and what will stay? The seam goes between the two." }
  - { q: "Why wait for the second change before you cut?", a: "The first one does not tell you what varies. The second shows it, and then the cut follows something real." }
  - { q: "Someone says “we used the factory pattern”. Why is the name worth something?", a: "It saves an explanation. The other person knows at once where the seam is and what can be swapped." }
ten: "Think of a jacket. If it were made from one piece of cloth, a torn sleeve would mean a new jacket. Because it is sewn from pieces, you take off the sleeve and put on another. Programs are like that too. Good programmers think about which piece will need changing one day, and put the seam there."
try: "Look at something you own that can be repaired, such as a pencil with a new refill or a bicycle. Which piece comes off? Why did the makers put the join there?"
src: [gof, alexander, parnas, metz, fowler-ref, norvig]
---
Somebody wrote a program that learns to read digits. It works. Then they are asked for another loss, for data that does not fit in memory, for a plot on a web page. Each wish is small. Yet each one means opening the same file, reading all of it, and hoping.

The program is made from one piece of cloth. A **design pattern** is an agreed place to cut it.

## The same three questions

Every pattern in this book answers the same three questions.

1. **What keeps changing?** The loss, the data, the device, who wants to be told.
2. **What should stay as it is?** The loop, usually.
3. **What do the two sides have to know about each other?** As little as possible. Tailors mark it with a notch. Programmers call it an **interface**.

Here is the smallest seam there is. The loop does not know how “wrong” is measured. It only knows that it can call something with two values.

```python
def fit(points, wrong, steps=2000):
    a = 0.0                                  # we look for y = a * x
    for _ in range(steps):
        up, down = (sum(wrong(y - k * x) for x, y in points) for k in (a + 0.001, a - 0.001))
        a += 0.001 if up < down else -0.001
    return round(a, 2)

points = [(1, 1.1), (2, 1.9), (3, 3.2), (4, 3.9), (5, 14.0)]   # the last one is a typing error
print("squared ", fit(points, lambda r: r * r))
print("absolute", fit(points, abs))
```
```text
squared  1.82
absolute 1.07
```

Two answers, one loop, and the loop was not opened. The rest of the book is variations on this.

## A seam is not free

It must be sewn, named and understood. Whoever reads the program now has to jump between two places. So a cut pays only if the change it was made for really comes.

<div class="lab" data-lab="worth"></div>

A good habit is the **rule of three**. Write it plainly once. Copy it the second time, and wince. The third time, cut. Sandi Metz puts the reason in one line: duplication is far cheaper than the wrong abstraction.

## Where the names come from

The idea is from building. In 1977 Christopher Alexander and colleagues described 253 patterns for towns and houses, such as a window seat or a room with light from two sides. In 1994 four authors did the same for programs and wrote down 23. They are often called the Gang of Four. This book has all 23 and adds 21 that came later: some from machine learning, some from working with language models.

Read the [Big Picture](big_picture.md) first if you have not. If you have a problem and want its pattern, go to [Which pattern?](appendix_a_quick_reference.md)

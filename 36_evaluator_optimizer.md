---
sw: checker
title: Maker and checker
tease: One makes, one judges, and it goes round.
dek: The second look is worth something only if the one who looks knows more, or sees something else, than the one who made it.
quiz:
  - { q: "Which judge beats all others?", a: "One that cannot be talked round: a test, a compiler, a calculation, a measurement." }
  - { q: "Why does “check your answer again” often not help?", a: "The same model with the same knowledge repeats the mistake, or changes a right answer into a wrong one." }
  - { q: "When do more tries stop helping?", a: "When the judge lets wrong ones through as easily as right ones." }
ten: "You write a sum and your friend checks it. If your friend is good at sums, you both get better. If your friend says “looks nice” to everything, you could have asked the cat. And if you check it yourself five minutes later, you often miss the same mistake."
try: "Write five sums, two of them wrong. Ask one person to check by looking, and one with a calculator. Who found both?"
src: [selfcorrect, selfrefine, judge-paper, anthropic-agents]
---
The first draft is nearly right. A second look could catch the rest. The pattern is an old one: writer and editor, programmer and test.

<div class="lab" data-lab="bestof"></div>

## The cut

Between making and judging. The judge returns two things: whether it is good enough, and if not, *what* is wrong. Here the maker is a stand-in with three drafts and the judge is a real test.

```python
drafts = iter(["def days(a, b): return b - a",
               "def days(a, b): return (b - a) % 365",
               "from datetime import date\ndef days(a, b): return (date.fromisoformat(b) - date.fromisoformat(a)).days"])
CASES = [(("2026-12-24", "2026-12-31"), 7), (("2024-02-28", "2024-03-01"), 2)]

def judge(code):
    box = {}
    exec(code, box)                             # real programs run this in a locked room
    for args, want in CASES:
        try: got = box["days"](*args)
        except Exception as e: return f"days{args} raised {type(e).__name__}: {e}"
        if got != want: return f"days{args} gave {got}, expected {want}"

def loop(make, judge, rounds):
    said, before = None, None
    for n in range(1, rounds + 1):
        work = make(said)                       # the maker hears what was wrong
        before, said = said, judge(work)
        if said is None: return n, work
        print(f"  round {n}: {said}")
        if said == before: print("  the same complaint twice, so this way leads nowhere")
    return None, work

n, work = loop(lambda said: next(drafts), judge, rounds=4)
print("accepted in round", n)
```
```text
  round 1: days('2026-12-24', '2026-12-31') raised TypeError: unsupported operand type(s) for -: 'str' and 'str'
  round 2: days('2026-12-24', '2026-12-31') raised TypeError: unsupported operand type(s) for -: 'str' and 'str'
  the same complaint twice, so this way leads nowhere
accepted in round 3
```

The loop notices when the same complaint comes twice. That is the moment to stop or to try something else.

## Can a model be its own judge?

Usually not well. Jie Huang and colleagues asked models in 2023 to look over their own school sums with no help from outside. One went from 75.9 percent right to 74.7 after two rounds. With a hint from outside about what was wrong, it does improve.

So give the judge something the maker did not have:

1. **A fact.** Run the test, compile it, recompute the sum, open the link.
2. **A list.** “Does it name the date? The price? Is it under 100 words?” Yes or no for each.
3. **Other eyes.** Another model with a fresh start, that sees the result and not the reasons.

If a model must judge, check the judge. Take 50 cases that people have judged and see how often it agrees. Models as judges tend to like long answers, and the first of two. The [Evals guide](https://divine-benevolence.github.io/evals/) says more.

## Leave it when

Nobody can say what “better” means. Then the loop goes round and changes words.

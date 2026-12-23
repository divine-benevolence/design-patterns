---
sw: breaker
title: Resilience
tease: What to do when the others fail.
dek: Time limit, try again, stop trying, fall back. Four small patterns that keep one broken service from pulling down the rest.
quiz:
  - { q: "Which of the four comes first?", a: "The time limit. Without it, none of the others ever gets a turn." }
  - { q: "Why does trying again sometimes make things worse?", a: "If a service is overloaded, everybody’s second and third try triples the load." }
  - { q: "What must a fallback never do?", a: "Pretend. It should say that the answer is older or simpler." }
ten: "You ring at a friend’s door. Nobody opens. You wait a little and ring again. After the third time you do not stand there all day. You leave a note, go and play something else, and come back later to try once."
try: "Agree with somebody on rules for calling each other: how long to let it ring, how often to try again, when to give up and what to do instead."
src: [nygard, breaker-fowler, pybreaker, tenacity-docs, aws-jitter]
---
Your service calls another. One day that one becomes slow. Your service waits, politely, in all of its hundred places at once. Now yours is down as well, and so is the one that calls you.

## Four patterns, in this order

1. **Time limit.** Every call over a network gets one. The default in `requests` is to wait for ever.
2. **Retry**, for faults that pass by themselves. A few times, with growing pauses, and a random part in each pause so that not everybody comes back at once. Only for things that may happen twice.
3. **Circuit breaker**, for faults that do not pass. After several failures in a row, stop asking for a while.
4. **Fallback.** A simpler answer instead of none.

<div class="lab" data-lab="breaker"></div>

## The breaker is a state machine

Closed, open, half open: three [states](20_state.md) and a clock.

```python
class Breaker:
    def __init__(self, f, limit, rest, clock): self.f, self.limit, self.rest, self.clock, self.bad, self.opened = f, limit, rest, clock, 0, None
    def __call__(self, *a):
        if self.opened is not None and self.clock() - self.opened < self.rest: raise RuntimeError("not even asked")
        try: out = self.f(*a)                                    # closed, or one test call
        except ConnectionError:
            self.bad += 1
            if self.opened is not None or self.bad >= self.limit: self.opened = self.clock()
            raise
        self.bad, self.opened = 0, None
        return out

now, last = 0, {"rate": 1.10, "at": 0}
def rate():
    if 3 <= now < 12: raise ConnectionError("down")
    return round(1.10 + now / 1000, 3)

guarded = Breaker(rate, limit=2, rest=4, clock=lambda: now)
def price():                                                      # the fallback says what it is
    try: r = guarded(); last.update(rate=r, at=now); return f"{r}"
    except (ConnectionError, RuntimeError) as e: return f"{last['rate']} (from {now - last['at']} s ago; {e})"

for now in range(14): print(f"{now:3}  {price()}")
```
```text
  0  1.1
  1  1.101
  2  1.102
  3  1.102 (from 1 s ago; down)
  4  1.102 (from 2 s ago; down)
  5  1.102 (from 3 s ago; not even asked)
  6  1.102 (from 4 s ago; not even asked)
  7  1.102 (from 5 s ago; not even asked)
  8  1.102 (from 6 s ago; down)
  9  1.102 (from 7 s ago; not even asked)
 10  1.102 (from 8 s ago; not even asked)
 11  1.102 (from 9 s ago; not even asked)
 12  1.112
 13  1.113
```

The clock is [handed in](08_dependency_injection.md), so the example needs no waiting and gives the same result every time.

## Things worth knowing

**One breaker for each service**, not one for all. Otherwise a broken weather service stops the payments.

**Do not count every error.** If you sent a wrong request, the other side is well and says so.

**Bulkheads.** Ships have walls inside so that one hole does not sink them. Give the slow service its own ten places, and the other ninety stay free.

**Language models** fail in a further way: they answer, and the answer has the wrong form. Check it, tell the model what was wrong, try once or twice. Then take another model, or say that it did not work.

## Leave it when

One person, one call, one script. Then a time limit and a clear error are better than any machinery.

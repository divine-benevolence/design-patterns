---
sw: compaction
title: Memory
tease: What to keep when not everything fits.
dek: A model remembers only what is in front of it. Everything else must be written down somewhere, and found again.
quiz:
  - { q: "Why not simply put everything into the prompt?", a: "It costs time and money, and models use long prompts less well. Facts in the middle are missed." }
  - { q: "Which facts should be written as notes at once?", a: "Those that must never be lost: a person’s wishes, limits, decisions and their reasons." }
  - { q: "What must a memory be able to do besides keeping?", a: "Forget and correct. A wrong or old note does harm every time it is read." }
ten: "Your school desk is small. You cannot have all your books on it. You keep today’s book open, put the others in your bag and write the important things in a notebook. Who writes nothing down and only crams the desk will find nothing."
try: "Tell a long story to a friend. They may write only five words. Tomorrow they tell it back. Which five words were the best?"
src: [contextrot, lostmiddle, memgpt, anthropic-context, gof]
---
A conversation with a tailor’s assistant has gone on for an hour. In the first minute somebody said: “He is allergic to wool.” Now the lining is ordered.

<div class="lab" data-lab="keep"></div>

## More room is not the answer alone

Models read a million tokens now. That does not mean that they use them well. In 2023 Nelson Liu and colleagues found that facts in the middle of a long prompt were missed more than those at the start or the end. In 2025 Chroma tested 18 newer models, and all of them became less reliable as the text grew, even on simple tasks. They called it **context rot**.

## The cut

Between what is said now and what is kept. Three drawers have proved useful.

| Drawer | Holds | Made by |
|---|---|---|
| The desk | the last few turns, word for word | nothing to do |
| The notes | wishes, decisions, open points | writing them down the moment they come up |
| The archive | everything, outside | a file, and a search |

```python
class Memory:
    def __init__(self, room): self.room, self.turns, self.notes, self.archive = room, [], {}, []
    def hear(self, text):
        self.archive.append(text); self.turns.append(text)
        while self.size() > self.room and len(self.turns) > 1: self.turns.pop(0)       # the oldest leaves the desk
    def note(self, key, value): self.notes[key] = value                                 # a new note replaces the old
    def size(self): return sum(len(t.split()) for t in [*self.turns, *self.notes.values()])
    def prompt(self): return {"notes": self.notes, "now": self.turns}
    def look_up(self, word): return [t for t in self.archive if word in t.lower()]

m = Memory(room=22)
m.hear("I need a coat for my brother."); m.hear("He is allergic to wool."); m.note("material", "no wool")
m.note("size", "188 cm"); m.hear("Sorry, he is 194 cm."); m.note("size", "194 cm")
for t in ("Here are twelve cloths for you.", "Number nine looks good.", "Then order the lining, please."): m.hear(t)
print(m.prompt())
print(m.look_up("allergic"))
```
```text
{'notes': {'material': 'no wool', 'size': '194 cm'}, 'now': ['Here are twelve cloths for you.', 'Number nine looks good.', 'Then order the lining, please.']}
['He is allergic to wool.']
```

The sentence about the wool left the desk long ago. The note is still there, and so is the original, for anyone who asks.

## Compaction

Coding agents work for hours. When the desk is nearly full they write a summary and go on with a clean one. This is a [checkpoint](26_checkpoint.md) made of words. The good ones contain what a colleague would need who takes over tomorrow: the goal, what is done, what was decided and why, what is open, and where the files are. The most common fault is a summary that keeps the plan and drops the reasons.

## Three warnings

**A memory is a door.** If the agent keeps what it read on a strange web page, someone else is writing in your notebook. Write down where each note came from.

**People have rights.** A note about a person is personal data. They must be able to see it and have it removed.

**Old notes lie.** Put a date on each, and check it before anything depends on it.

## Leave it when

The talk is short. Then keep it all.

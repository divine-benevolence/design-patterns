---
sw: blackboard
title: Agents that talk
tease: Who tells whom, and what gets lost on the way.
dek: As soon as there are several, the shape of their talk decides how well they work. Fewer lines are better, and a shared page is better still.
quiz:
  - { q: "What is a blackboard in a program?", a: "One shared place where everybody writes what they know and reads what the others wrote." }
  - { q: "Why does a row of agents lose information?", a: "Each one retells what it heard, and each retelling leaves something out." }
  - { q: "Most failures of agent teams come from where?", a: "From unclear roles and orders, from misunderstandings between them, and from nobody checking the result." }
ten: "If everyone in class tells everyone else, there is noise. If you whisper along a row, the sentence changes. If each writes one line on the board, everyone can read the same thing, and it is still there tomorrow."
try: "Plan a party with four people in two ways: only by whispering in a row, then with a sheet of paper in the middle. Which plan had fewer mistakes?"
src: [gof, mast, hearsay, a2a, maf, mcp26, scaling-agents]
---
One agent plans, one writes, one checks. Each is good at its work. And together they deliver something none of them would have signed.

<div class="lab" data-lab="talk"></div>

## The cut

Between those who work and what they know together. In the 1970s a speech program called HEARSAY-II let its experts for sounds, words and sentences write on one shared **blackboard** and never talk to each other. The idea is back, and today the board is often a file.

```python
class Board:
    def __init__(self, goal): self.goal, self.lines = goal, []
    def write(self, who, about, text):
        for l in self.lines:
            if l["about"] == about and l["valid"]: l["valid"] = False       # replaced, still readable
        self.lines.append({"who": who, "about": about, "text": text, "valid": True})
    def read(self): return {l["about"]: l["text"] for l in self.lines if l["valid"]}

def cutter(b):  b.write("cutter", "length", "2.9 m")
def buyer(b):   b.write("buyer", "stock", "3.0 m, but 1.4 m wide")
def checker(b):
    if "1.4" in b.read().get("stock", ""): b.write("checker", "length", "3.1 m, because the cloth is narrow")

b = Board("a coat in size 52")
for agent in (cutter, buyer, checker): agent(b)
print(b.read())
print([(l["who"], l["text"], l["valid"]) for l in b.lines if l["about"] == "length"])
```
```text
{'stock': '3.0 m, but 1.4 m wide', 'length': '3.1 m, because the cloth is narrow'}
[('cutter', '2.9 m', False), ('checker', '3.1 m, because the cloth is narrow', True)]
```

Nobody passed on a message, and one can still see who thought what and when.

## A mediator, a handoff

**Mediator.** One in the middle talks with all others: the [orchestrator](35_orchestrator_worker.md) is one. Few lines, and everything hangs on one head.

**Handoff.** The conversation goes to somebody else entirely, like a call that is put through. Send along a note that says what the person wants, what was tried and what was promised.

## Why teams fail

Mert Cemri and colleagues read more than 1,600 records from seven agent systems in 2025. They found 14 ways to fail in three groups: unclear roles and orders, misunderstandings between agents, and nobody who really checks the result. Better models help with some of them. The rest is a matter of organisation, as in an office.

## Common languages

- **MCP** joins an agent with tools.
- **A2A** joins agents of different makers. Version 1.0 came in 2026, looked after by the Linux Foundation.
- Frameworks come and go. Microsoft put AutoGen into maintenance and released its Agent Framework 1.0 in April 2026. Keep your own logic apart from them, behind an [adapter](10_adapter_bridge.md).

## Leave it when

One agent with good tools can do it. It has the whole story in its head, and that is worth more than any team structure. Start there, and split only when you can say what went wrong.

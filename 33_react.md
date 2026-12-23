---
sw: react
title: Reason and act
tease: Decide, do, look, and again.
dek: A language model in a loop with tools. It decides on a step, your program does it, the result goes back in.
hero: loopf
quiz:
  - { q: "Who runs the tool?", a: "Your program. The model only writes which one it wants and with what." }
  - { q: "What three things must every such loop have?", a: "A limit on rounds, a check before anything that cannot be undone, and errors that go back to the model as text." }
  - { q: "When is a fixed list of steps better?", a: "When you know the steps. It is cheaper, quicker and does the same every time." }
ten: "A detective does not guess the culprit in the armchair. They have an idea, go and look, learn something and get a new idea. Think, do, look. And at some point there must be an end, or the film never finishes."
try: "Hide something and play detective with a friend. They may ask one question at a time and must say aloud what they learned before they ask the next."
src: [react-paper, anthropic-agents, mcp26]
---
A language model answers from what it learned long ago. It does not know what is in your storeroom today. It cannot multiply reliably. Give it hands, and let it look.

<div class="lab" data-lab="agent"></div>

## The cut

Between deciding and doing. The model decides. Ordinary code does, and can say no. Here the model is a stand-in that plays from a script, so you see the loop itself and nothing else.

```python
import json
stock = {"green 9": 3.0}
TOOLS = {"stock": lambda cloth: f"{stock[cloth]} m", "calc": lambda a, b: f"{a * b:.3f}", "order": lambda cloth, m: "ordered"}
ASK_FIRST = {"order"}

def agent(model, question, allow, rounds=6):
    talk = [{"role": "user", "content": question}]
    for _ in range(rounds):
        step = model(talk)                                       # decide
        if "answer" in step: return step["answer"]
        name, args = step["tool"], step["args"]
        if name not in TOOLS: seen = f"there is no tool {name!r}, only {', '.join(TOOLS)}"
        elif name in ASK_FIRST and not allow(name, args): seen = "a person said no"
        else:
            try: seen = TOOLS[name](**args)                      # act
            except Exception as e: seen = f"{type(e).__name__}: {e}"
        talk += [{"role": "assistant", "content": json.dumps(step)}, {"role": "tool", "content": seen}]     # look
        print(f"  {name}({', '.join(map(repr, args.values()))}) -> {seen}")
    return "I ran out of rounds. This is what I found: " + talk[-1]["content"]

script = iter([{"tool": "stock", "args": {"cloth": "green9"}}, {"tool": "stock", "args": {"cloth": "green 9"}},
               {"tool": "calc", "args": {"a": 2.9, "b": 1.5 / 1.4}}, {"tool": "order", "args": {"cloth": "green 9", "m": 1}},
               {"answer": "3.1 m needed, 3.0 m there. Not enough. I did not order more."}])
print(agent(lambda talk: next(script), "Enough green 9 for a coat?", allow=lambda *a: False))
```
```text
  stock('green9') -> KeyError: 'green9'
  stock('green 9') -> 3.0 m
  calc(2.9, 1.0714285714285714) -> 3.107
  order('green 9', 1) -> a person said no
3.1 m needed, 3.0 m there. Not enough. I did not order more.
```

Look at the first line. The name was wrong, the error went back as text, and the next try was right. A loop that crashes at the first mistake takes away what the model does best.

## What the paper showed

Shunyu Yao and colleagues named the pattern ReAct in 2022. Reasoning alone invents facts. Acting alone loses the thread. Taking turns did better than either on questions that need looking up. Today models are trained for it and the loop is a normal part of every library.

Tools from elsewhere usually come through **MCP**, a common plug for tools. That is an [adapter](10_adapter_bridge.md) which the whole industry has agreed on.

## Leave it when

You know the steps. “Read the invoice, take out the sum, compare it with the order” is three lines of code with a model in one of them. Anthropic’s advice from building such systems is the same: start with the simplest thing, and add freedom only where it earns its cost.

The [Agents guide](https://divine-benevolence.github.io/agents/) goes much further.

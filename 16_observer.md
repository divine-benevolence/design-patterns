---
sw: observer
title: Observer
tease: Say that something happened. Let others care.
dek: The one who does the work only announces it. Whoever is interested listens, and the worker does not know who that is.
quiz:
  - { q: "What does the training loop know about the logger?", a: "Nothing. It knows a list of things to call." }
  - { q: "A listener raises an error. What should happen?", a: "You decide it on purpose: note it and go on for a plot, stop for a failed checkpoint." }
  - { q: "Why is “stop now” a special case?", a: "Listeners normally do not answer. To stop, one of them must set a flag that the loop looks at." }
ten: "The school bell rings. It does not know who hears it. The children run out, the cook opens the kitchen, a teacher looks at the clock. If a new teacher comes, nobody has to change the bell."
try: "Choose a sound, such as a clap. Agree with three people what each does when they hear it. Add a fourth person without telling the one who claps."
src: [gof, hf-callbacks, lightning-callbacks]
---
The loop trains. It also prints, writes to a file, draws a plot, saves the best network, checks whether to stop, and sends a message. The training is four lines. The rest is forty, and every project wants another forty.

<div class="lab" data-lab="bus"></div>

## The cut

```python
class Loop:
    def __init__(self, *listeners): self.listeners, self.stop = listeners, False
    def tell(self, event, **news):
        for l in self.listeners:
            if hasattr(l, event): getattr(l, event)(self, **news)
    def run(self, scores):                          # the numbers stand in for real training
        for epoch, score in enumerate(scores):
            self.tell("epoch_end", epoch=epoch, score=score)
            if self.stop: break
        self.tell("finished")

class Best:
    score = 0
    def epoch_end(self, loop, epoch, score):
        if score > self.score: self.score, self.epoch = score, epoch
    def finished(self, loop): print(f"best: {self.score} in epoch {self.epoch}")

class Patience:
    def __init__(self, n): self.n, self.left, self.top = n, n, 0
    def epoch_end(self, loop, epoch, score):
        self.left = self.n if score > self.top else self.left - 1
        self.top = max(self.top, score)
        if not self.left: loop.stop = True; print("stopped after epoch", epoch)

Loop(Best(), Patience(3)).run([.62, .74, .81, .84, .83, .84, .82, .81])
```
```text
stopped after epoch 6
best: 0.84 in epoch 3
```

Keras, Lightning and the Transformers trainer are all built this way. They call them **callbacks**, with names such as `on_epoch_end` and `on_save`. That fixed list of names is the outline. You write only the methods you care about.

## Three questions to settle early

**What if a listener fails?** A plot must not end a training run of three weeks. A failed checkpoint should. Decide it for each, in the place where they are called.

**Does the order matter?** If the stopper reads what the saver wrote, they are no longer independent. Some frameworks run checkpoint callbacks last on purpose. If you find yourself numbering listeners, write the steps into the loop instead.

**How often do you call?** An event for every batch, with a listener that sends something over the network, makes the graphics card wait for a web page. Collect, and send every hundred steps.

## Leave it when

There is one listener and always will be. And avoid long chains in which one event sets off another: “who called this?” becomes a question for a detective.

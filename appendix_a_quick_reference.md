---
sw: absfactory
title: Which pattern?
tease: Two questions, one swatch.
dek: Do not start from the list of patterns. Start from the change that hurt, and ask what it was that changed.
quiz:
  - { q: "A new loss needs an edit in the training loop. What changes, and which pattern fits?", a: "How a step is done. Strategy." }
  - { q: "Three colleagues want to be told when training ends. Which one?", a: "Observer. They listen and do not answer." }
ten: "When something in your room keeps getting in the way, you do not buy ten boxes first. You ask: what is it that is always lying around? Then you buy the box for that."
try: "Think of something that annoys you every week. Is the trouble what you use, how you do it, or who needs to know?"
src: [gof, refguru, norvig]
---
<div class="lab" data-lab="which"></div>

## If you hear yourself say …

| You say | Try | Chapter |
|---|---|---|
| “Not another `elif`.” | Strategy, or a registry | [15](15_strategy.md), [6](06_registry.md) |
| “I cannot test this without the internet.” | Hand it in | [8](08_dependency_injection.md) |
| “Where else is this name checked?” | Factory | [4](04_factory.md) |
| “It nearly fits.” | Adapter | [10](10_adapter_bridge.md) |
| “The same five lines around every function.” | Decorator | [11](11_decorator.md) |
| “And please send me a message when it is done.” | Observer | [16](16_observer.md) |
| “Only three lines are different from the other script.” | Template method | [17](17_template_method.md) |
| “It should not be possible to get here.” | State | [20](20_state.md) |
| “Out of memory.” | Iterator, sharding | [21](21_iterator.md), [27](27_distributed.md) |
| “Why does it run all of it again?” | Pipeline graph | [28](28_data_pipeline.md) |
| “How did we get that number?” | Run record | [30](30_experiment_tracking.md) |
| “It has been hanging for an hour.” | Time limit, breaker | [32](32_resilience.md) |
| “The model made that up.” | Retrieval, tools | [37](37_rag.md), [33](33_react.md) |
| “It forgot what I said.” | Notes | [39](39_memory.md) |

## Pairs that are easily mixed up

| | One | The other |
|---|---|---|
| Adapter and facade | makes one thing fit | makes many things simple |
| Decorator and proxy | adds something | decides about access |
| Strategy and state | you choose the way | the past chooses the way |
| Strategy and template | passes in the step | inherits the frame |
| Factory and builder | which one | from which options |
| Observer and mediator | one tells many, who are silent | one in the middle, all talk to it |
| Chain and pipeline | the first who can, ends it | everyone has a turn |
| Router and chain | decides, then sends | tries, then passes on |

Everything as cloth is in the [Swatch Book](swatches.md).

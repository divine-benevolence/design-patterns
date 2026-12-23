---
sw: singleton
title: Bad seams
tease: Cuts that make things worse.
dek: Six ways to cut wrongly. You will find all of them in your own old code, and that is a good sign.
quiz:
  - { q: "What is worse than one large class?", a: "Ten small ones that must always be changed together. It is still one piece, only harder to read." }
  - { q: "Why is copying sometimes right?", a: "Two pieces that look alike today may change for different reasons. Joining them ties two strangers together." }
ten: "You can also sew badly: forty tiny patches where one piece of cloth would do, or a zip where nothing ever opens. A good tailor also knows where not to cut."
try: "Look at a toy or a tool that annoys you. Is there a join in the wrong place, or one that is missing?"
src: [antipatterns-book, sculley, metz, fowler-ref]
---
<div class="lab" data-lab="smell"></div>

## The other way round

Every pattern in this book can be overdone. This is what it looks like, and the way back.

| It looks like | It came from | The way back |
|---|---|---|
| one class with one child | “we may need another” | melt them together |
| eleven arguments handed through five functions | injection without thought | group what belongs together, or build it where it is used |
| an event that sets off an event that sets off an event | observers of observers | write the steps down one after another |
| a wrapper around a wrapper around a library | fear of the library | use the library, wrap the three calls that matter |
| settings for everything | “then we are flexible” | choose. Delete the others |
| six agents for one e-mail | a talk at a conference | one agent, one prompt |

## Special ones around models

**Glue.** In 2015 D. Sculley and others at Google wrote that in a grown learning system perhaps five percent of the code is learning. The rest joins things. Glue is where [adapters](10_adapter_bridge.md) belong, one for each foreign package.

**The jungle of steps.** Each new source of data adds one more script. In the end nobody knows which file is made from which. The cure is a [graph](28_data_pipeline.md).

**Two versions of the same thing.** The data is prepared in Python for training and in another language for serving. They differ in one rounding. Share the code or test that both agree.

**The test set that everyone has used.** Whoever chooses among a hundred models with the same test set has trained on it. Keep one that is opened once.

## How to repair without breaking

1. Write a test that holds what it does now, right or wrong.
2. Make one cut. Run the test.
3. Commit, so that you can go back.
4. Repeat, and stop when the next change becomes easy. Not when it is beautiful.

The [Software guide](https://divine-benevolence.github.io/software/) has a chapter on each of these steps.

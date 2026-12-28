# Misrule

**Misrule helps teachers write subtraction worksheets that catch misunderstandings, by showing which wrong rules a student could use and still get full marks.**

**Try it: https://try-misrule.vercel.app** (no sign-up, nothing you type is sent anywhere)

![Maya's worksheet: 10 out of 10, then 503 − 126 = 387](docs/screenshot.jpg)

Three steps for judges:

1. Answer the question about Maya, then guess what she'd write next.
2. Press **Fix it** under "Check your worksheet" and watch the red dots.
3. Under "See the whole class", switch between the two worksheets. Same twelve students, very different picture.

## Main result

Share of recorded wrong rules that still score 10 out of 10, weighted by how many students had them. 500 random 10-problem worksheets of each kind.

| Worksheet | As written | Three random swaps | Three Misrule swaps |
|---|---|---|---|
| Two digits, no borrowing | 98.3% | 56.0% | 2.2% |
| Two digits, with borrowing | 58.9% | 50.4% | 1.8% |
| Three digits, borrowing in the ones | 54.3% | 48.7% | 1.6% |
| Any three digits | 38.9% | 40.0% | 1.6% |
| Three digits, 0 on top | 18.1% | 20.0% | 1.4% |

The fixer knows these rules, so we also hid a random half from it: misses among the hidden rules fell from 41.4% to 7.0%.

With 2,000 simulated students, a fixed worksheet named a right rule 93.1% of the time (63.5% for an ordinary one) and predicted 96.6% of new wrong answers (38.8% for always guessing the commonest rule).

In 400 simulated classes, 86.0% of students with a wrong rule landed in a right group on the fixed worksheet (48.3% on the ordinary one). It wrongly grouped 1.6% of students who subtract correctly (0.3%). This test and the hidden-half test were added after the main run.

**Weakest result:** when a student uses a rule Misrule doesn't know, it confidently names a wrong one 23.6% of the time.
**Biggest gap:** no real student or teacher has tested it. The plan for that is in [docs/classroom-trial-plan.md](docs/classroom-trial-plan.md).

## Run it

Needs Node 18 or later. There is nothing to install.

    npm start        # http://localhost:3000
    npm test         # 10 tests, including all 44 published examples
    npm run eval     # reruns the main test, about a minute

- `web/` the site: plain HTML, CSS and JavaScript
- `eval/` the tests behind every number, and their results files
- `docs/` the test plan, how it works, and sources

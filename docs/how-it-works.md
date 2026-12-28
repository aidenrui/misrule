# How it works

**One procedure, many mistakes.** `web/subtract.js` does column subtraction. Each wrong rule in `web/rules.js` is a switch that changes one step, such as what happens when you borrow from a 0. All 44 reproduce the wrong answer printed in the 1985 paper. The paper lists more; we left out ones we couldn't express this way, ones with unreadable examples in the scan, and ones that behave the same as a rule already in the list.

**Checking a worksheet.** Misrule does the worksheet once with each rule. A rule that gets every answer right is invisible to that worksheet.

**Fixing it.** It tries every swap from about 650 problems and keeps the one that exposes the most students' rules, up to three times.

**Finding a student's rule.** It starts from how common each rule was, then updates with each answer (Bayes' rule). It also considers pairs of rules, a correct student who slipped, and "none of the above". When it isn't sure, it suggests the problem whose answer it can predict least well.

**Grouping a class.** Each student gets the same check. A student joins a group when one explanation is at least 50% likely, and groups that need the same lesson are shown together. Everyone else is "not sure yet", with the one problem that would tell you the most. The class test (`eval/class.js`) assumes 40% of students have a wrong rule, which is our guess.

**Judgment calls.** The paper gives counts for each rule alone and alongside others, but not which rules went together, so the weights for pairs are our estimate. The settings for slips and "none of the above" were tuned on small trial runs with seeds 1 and 2, before the final run with seed 20261228. The hidden-half test was added after that run.

## Sources

- K. VanLehn (1985), [Arithmetic Procedures are Induced from Examples](https://apps.dtic.mil/sti/pdfs/ADA169361.pdf). The rules, examples and counts.
- K. VanLehn, [Xerox PARC report on subtraction bugs](https://apps.dtic.mil/sti/pdfs/ADA137414.pdf). Wrong rules are unstable over short periods.
- J. S. Brown and K. VanLehn, [Repair Theory](https://www.lri.fr/~mbl/Stanford/CS477/papers/RepairTheory-SeelyBrown.pdf). Why students invent wrong rules.
- J. S. Brown, R. Burton and others (1977), [BUGGY](https://apps.dtic.mil/sti/pdfs/ADA043271.pdf). A game where student teachers work out a computer student's wrong rule. "Think like the student" follows it.
- Related work: [Automatic Diagnosis of Students' Misconceptions in K-8 Mathematics](https://www.cs.cornell.edu/~molly/chi2018.html) (2018) and [MalruleLib](https://arxiv.org/pdf/2601.03217) (2026) model student mistakes. Neither checks a teacher's worksheet for blind spots, as far as we found.

Fonts: Lexend and Patrick Hand, SIL Open Font License.

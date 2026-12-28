# Test plan

Written before the final run. The test is run once with the seed below.

**Worksheets.** 500 random 10-problem worksheets of each of five common kinds:
two digits with no borrowing, two digits with borrowing, three digits with one borrow in the ones,
any three digits, and three digits with a 0 in the top number.

**Test A, full marks.** For each worksheet, which of the 44 recorded wrong rules still score 10 out of 10?
Each rule is weighted by how many students in the 1985 paper had it. We compare the original sheet with the
same sheet after Misrule swaps 1, 2 or 3 problems, and after swapping 3 for random three-digit problems.

**Test B, naming the rule.** 2,000 simulated students, each with one or two wrong rules drawn by those same
counts, plus careless slips: in 3% of columns the digit written is off by one or two. They take an original
"any three digits" sheet, the sheet after 3 swaps, or 10 problems chosen one at a time. We count how often the
most likely answer contains the right rule, and how often it predicts what the student writes on 5 new
problems that a correct student would get right and this one gets wrong.
Baseline: always guess the most common rule.

**Test C, unknown rules.** Each rule in turn is removed from Misrule, then a student who uses it takes the
adaptive 10. A false alarm is naming some other rule with 90% confidence or more.

**Targets.** A: three swaps cut the missed share to under 10% on every kind of sheet.
B: the adaptive 10 names a correct rule at least 80% of the time. C: false alarms under 25%.

**What this can't show.** The students are simulated. No real student or teacher has been tested.

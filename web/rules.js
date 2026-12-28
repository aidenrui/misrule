// Wrong rules that real students were found using, from the appendix of
// K. VanLehn, "Arithmetic Procedures are Induced from Examples" (Xerox PARC, 1985),
// a study of 1,147 students in grades 2 to 5.
// ex: [top, bottom, the wrong answer printed in the paper]
// n: [students with only this rule, students with it alongside others]
// name, says, and family are ours, in plain words.

export const RULES = [
  // Never really borrows
  { id: 'smaller-from-larger', o: { flip: true }, ex: [253, 118, '145'], n: [103, 12], family: 'flip', name: 'Always takes the smaller digit from the larger', says: 'If the top digit is too small, flip them.' },
  { id: 'zero-instead-of-borrow', o: { writeZero: true }, ex: [140, 28, '120'], n: [1, 0], family: 'flip', name: 'Writes 0 when the top digit is too small', says: 'You can’t take a big number from a small one, so it’s 0.' },
  { id: 'smaller-from-larger-except-last', o: { flipUntilLast: true }, ex: [313, 228, '95'], n: [0, 3], family: 'flip', name: 'Flips the digits, except beside the front column', says: 'Only borrow from the front number. Flip the rest.' },
  { id: 'borrow-once-then-smaller-from-larger', o: { flipAfterFirst: true }, ex: [133, 38, '115'], n: [0, 12], family: 'flip', name: 'Borrows once, then flips the digits', says: 'You only get to borrow once.' },
  { id: 'smaller-from-larger-when-borrowed-from', o: { flipIfPaid: true }, ex: [133, 38, '115'], n: [0, 7], family: 'flip', name: 'Flips the digits in a column that already lent a ten', says: 'That column already gave one away, so it can’t borrow.' },

  // Borrows, but doesn't pay for it
  { id: 'borrow-no-decrement', o: { noPay: true }, ex: [143, 28, '125'], n: [10, 8], family: 'pay', name: 'Borrows a ten but never takes it away', says: 'Put a 1 in front of the small digit and carry on.' },
  { id: 'borrow-no-decrement-except-last', o: { noPayUntilLast: true }, ex: [313, 228, '95'], n: [4, 2], family: 'pay', name: 'Takes the ten away only from the front column', says: 'Only the first number gets smaller.' },
  { id: 'always-borrow-left', o: { payLeftmost: true }, ex: [602, 137, '375'], n: [6, 0], family: 'pay', name: 'Always borrows from the front column', says: 'Borrow from the first number.' },
  { id: 'forget-borrow-over-blanks', o: { noPayOverBlank: true }, ex: [143, 88, '155'], n: [1, 3], family: 'pay', name: 'Forgets to take the ten when nothing sits below', says: 'Nothing’s under that one, so it stays the same.' },
  { id: 'borrow-skip-equal', o: { skipEqual: true }, ex: [293, 198, '5'], n: [0, 4], family: 'pay', name: 'Won’t borrow from a column whose digits match', says: 'Those two are the same, so leave them alone.' },
  { id: 'borrow-dont-decrement-unless-bottom-smaller', o: { payOnlyIfBottomSmaller: true }, ex: [563, 388, '185'], n: [2, 2], family: 'pay', name: 'Takes the ten only from a column that can spare it', says: 'That one’s already too small, so don’t take any more.' },

  // Trouble borrowing through a zero
  { id: 'stops-borrow-at-zero', o: { zero: 'stop' }, ex: [203, 178, '35'], n: [34, 30], family: 'zero', name: 'Stops borrowing when it meets a 0', says: 'You can’t take one from 0, so just carry on.' },
  { id: 'borrow-across-zero', o: { zero: 'skip' }, ex: [303, 78, '135'], n: [13, 29], family: 'zero', name: 'Jumps over the 0 to borrow', says: 'Zero has none, so go to the next one.' },
  { id: 'borrow-from-zero', o: { zero: 'nine' }, ex: [103, 45, '158'], n: [10, 4], family: 'zero', name: 'Turns the 0 into a 9 for free', says: 'Zero becomes 9.' },
  { id: 'borrow-across-zero-over-zero', o: { zero: 'skipOverZero' }, ex: [303, 208, '5'], n: [1, 14], family: 'zero', name: 'Jumps over a 0 that has a 0 below it', says: '0 take away 0 is 0, so leave it.' },
  { id: 'dont-decrement-zero', o: { zero: 'keepTen' }, ex: [603, 138, '475'], n: [3, 4], family: 'zero', name: 'Turns the 0 into 10 and leaves it there', says: 'Zero borrows, so now it’s 10.' },
  { id: 'dont-decrement-zero-over-blank', o: { zero: 'stopOverBlank' }, ex: [103, 8, '105'], n: [4, 2], family: 'zero', name: 'Stops at a 0 that has nothing below it', says: 'Nothing’s under the zero, so leave it.' },
  { id: 'stops-borrow-at-multiple-zero', o: { zero: 'stopMany' }, ex: [1003, 358, '655'], n: [2, 1], family: 'zero', name: 'Stops borrowing when it meets two zeros', says: 'There’s nothing to borrow from.' },
  { id: 'borrow-from-zero-is-ten', o: { zero: 'ten' }, ex: [800, 168, '742'], n: [1, 1], family: 'zero', name: 'Turns the 0 into a 10 for free', says: 'Zero becomes 10.' },
  { id: 'smaller-from-larger-instead-of-borrow-from-zero', o: { nextZero: 'flip' }, ex: [101, 56, '55'], n: [0, 5], family: 'zero', name: 'Flips the digits when it would have to borrow from 0', says: 'Zero can’t lend, so flip them.' },
  { id: 'top-instead-of-borrow-from-zero', o: { nextZero: 'top' }, ex: [300, 39, '270'], n: [0, 1], family: 'zero', name: 'Copies the top digit when it would have to borrow from 0', says: 'Zero can’t lend, so keep the top one.' },
  { id: 'from-bottom-instead-of-zero', o: { nextZero: 'bottom' }, ex: [203, 158, '65'], n: [0, 1], family: 'zero', name: 'Borrows from the bottom number when the top has a 0', says: 'Take it from the one below instead.' },
  { id: 'decrement-all-on-multiple-zero', o: { allNines: true }, ex: [400, 199, '200'], n: [3, 3], family: 'zero', name: 'Turns every 0 into a 9, even the last one', says: 'All the zeros turn into nines.' },

  // Wrong facts about zero
  { id: 'diff-0-n-is-n', o: { zeroTake: 'n' }, ex: [140, 21, '121'], n: [1, 37], family: 'fact', name: 'Thinks 0 take away a number is that number', says: '0 take away 1 is 1.' },
  { id: 'diff-0-n-is-0', o: { zeroTake: '0' }, ex: [140, 21, '120'], n: [0, 10], family: 'fact', name: 'Thinks 0 take away anything is 0', says: 'You have nothing, so nothing’s left.' },
  { id: 'diff-n-0-is-0', o: { takeZero: true }, ex: [403, 208, '105'], n: [0, 2], family: 'fact', name: 'Thinks a number take away 0 is 0', says: 'Zero makes it zero.' },
  { id: 'diff-0-n-is-0-and-n-0-is-0', o: { zeroTake: '0', takeZero: true }, ex: [308, 293, '105'], n: [0, 3], family: 'fact', name: 'Writes 0 whenever there’s a 0 in the column', says: 'Zero makes it zero.' },
  { id: 'diff-0-n-is-n-and-n-0-is-0', o: { zeroTake: 'n', takeZero: true }, ex: [302, 192, '290'], n: [1, 0], family: 'fact', name: 'Mixes up both kinds of zero', says: '0 take away 9 is 9, and 2 take away 0 is 0.' },
  { id: 'treat-top-zero-as-ten', o: { zeroIsTen: true }, ex: [109, 81, '128'], n: [0, 1], family: 'fact', name: 'Treats a 0 on top as a 10', says: 'Zero is really ten.' },
  { id: 'diff-n-n-is-n', o: { equalIsSame: true }, ex: [235, 134, '131'], n: [0, 1], family: 'fact', name: 'Thinks a number take away itself is that number', says: '3 take away 3 is 3.' },

  // Trouble with a 1 on top
  { id: 'borrow-into-one-is-ten', o: { oneBecomesTen: true }, ex: [321, 89, '221'], n: [0, 5], family: 'one', name: 'Turns a 1 into 10 instead of 11 when borrowing', says: 'Borrowing makes it ten.' },
  { id: 'borrow-from-one-is-nine', o: { one: 'nine' }, ex: [113, 58, '145'], n: [0, 2], family: 'one', name: 'Turns a 1 into a 9 when borrowing from it', says: '1 becomes 9.' },
  { id: 'borrow-from-one-is-ten', o: { one: 'ten' }, ex: [913, 78, '935'], n: [0, 1], family: 'one', name: 'Turns a 1 into a 10 when borrowing from it', says: '1 becomes 10.' },
  { id: 'borrow-treat-one-as-zero', o: { one: 'zero' }, ex: [313, 158, '145'], n: [1, 3], family: 'one', name: 'Treats a 1 as a 0 when borrowing from it', says: 'The 1 is used up, so it’s 9.' },
  { id: 'decrement-one-to-eleven', o: { one: 'eleven' }, ex: [613, 238, '385'], n: [0, 1], family: 'one', name: 'Turns a 1 into an 11 when borrowing from it', says: '1 becomes 11.' },
  { id: '1-1-is-0-after-borrow', o: { paidOneTake: 'same' }, ex: [113, 18, '105'], n: [1, 7], family: 'one', name: 'Forgets that a 1 has already lent its one', says: '1 take away 1 is 0.' },
  { id: '0-n-is-n-after-borrow', o: { paidOneTake: 'n' }, ex: [113, 28, '125'], n: [1, 6], family: 'one', name: 'Copies the bottom digit once a 1 has become 0', says: '0 take away 2 is 2.' },
  { id: '0-n-is-0-after-borrow', o: { paidOneTake: '0' }, ex: [113, 28, '105'], n: [2, 3], family: 'one', name: 'Writes 0 once a 1 has become 0', says: 'There’s nothing left there.' },

  // Columns with nothing below, and matching digits
  { id: 'quit-when-bottom-blank', o: { stopAtBlank: true }, ex: [178, 59, '19'], n: [0, 5], family: 'layout', name: 'Stops when the bottom number runs out', says: 'Nothing left to take away, so I’m done.' },
  { id: 'ignore-leftmost-one-over-blank', o: { dropLeadingOne: true }, ex: [188, 33, '55'], n: [0, 6], family: 'layout', name: 'Ignores a 1 at the front', says: 'That 1 is just from borrowing.' },
  { id: 'sub-one-over-blank', o: { takeOneOverBlank: true }, ex: [343, 28, '215'], n: [0, 2], family: 'layout', name: 'Takes 1 from any column with nothing below', says: 'The front number always goes down by one.' },
  { id: 'n-n-causes-borrow', o: { equalBorrows: true }, ex: [288, 83, '1105'], n: [1, 0], family: 'layout', name: 'Borrows even when the two digits match', says: 'They’re the same, so I need to borrow.' },
  { id: 'n-n-is-1-after-borrow', o: { paidEqualIsOne: true }, ex: [354, 159, '215'], n: [1, 3], family: 'layout', name: 'Writes 1 when a column ends up one short', says: '5 take away 4 is 1.' },
  { id: 'add-instead-of-sub', o: { add: true }, ex: [118, 5, '123'], n: [1, 0], family: 'layout', name: 'Adds instead of subtracting', says: 'Add them up.' },
];

// What to do next, by family.
export const HELP = {
  flip: { title: 'They don’t trust borrowing yet', ask: 'Can you show me this one with tens blocks and ones?', do: 'Build the top number with tens and ones. Take the ones away first, and let them find out they have to break a ten.' },
  pay: { title: 'They borrow, but don’t keep track of the ten', ask: 'You made the ones bigger. Where did that ten come from?', do: 'Trade one real ten for ten ones and count what’s left in the tens pile. Cross out the old digit before writing anything else.' },
  zero: { title: 'Borrowing works until there’s a zero', ask: 'There are no tens here. Where could we get some?', do: 'Trade a hundred for ten tens, then one of those tens for ten ones. The zero turns into 9 because one of the ten was passed on.' },
  fact: { title: 'The borrowing is fine. Zero is the problem', ask: 'If you have 0 cookies, can I take 4 of them?', do: 'Work on 0 − n and n − 0 alone, with counters, before going back to big numbers.' },
  one: { title: 'A 1 on top trips them up', ask: 'What’s left in this column after it lends one?', do: 'Use problems with a 1 in the middle of the top number, and say the new value of each column out loud.' },
  layout: { title: 'They lose track of which columns to work on', ask: 'Can you point to each column and tell me what’s happening there?', do: 'Write the numbers on squared paper, and put a 0 in any empty square below.' },
};

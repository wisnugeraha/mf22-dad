# Longest Palindromic Substring

Entry for the make.fun competition "First to Pass: Longest Palindromic
Substring".

## What it does

For each line of the input, the program writes the length of the longest
palindromic substring of that line, one decimal integer per line, in order.

- A substring is a run of consecutive characters; characters are compared
  exactly as written. Letter case matters, and spaces and punctuation are
  characters like any other (`Abba` answers 2, ` aba ` answers 5).
- An empty line answers 0. Nothing after the final line feed is a line, so
  no extra answer is written for it.
- Only the length is reported, so ties between equally long palindromes do
  not need a tie-break rule.

## How it runs

`main.ts` at the repository root is the entrypoint, run by Node.js 22 with
no dependencies. The grader places the test file at `/input/<id>.in` (the
only file in `/input`) and reads the answers from `/output/<id>.out`; the
program discovers the `.in` file, processes it, and writes the matching
`.out` file. Two optional command-line arguments override the input and
output directories, which is how the tests drive it; the grader passes
none.

## Algorithm

Manacher's algorithm over the raw file bytes (the input is printable
ASCII, so one byte is one character and LF is the only separator). Two
linear passes compute, for every centre, the radius of the longest
odd-length and even-length palindrome around it, reusing radii from the
rightmost-reaching palindrome found so far. The greatest length seen is
the answer for the line. This is O(n) time per line and O(n) extra space
for the two radius arrays, which are reused across lines. Lines of 5,000
characters and files of 20,000 lines finish in a small fraction of the
3–5 second per-test limits.

## Tests

`node test.mjs` runs the program against fixture folders and checks:

- known cases: empty lines, single characters, even- and odd-length
  winners, ties, case sensitivity, spaces and punctuation;
- empty lines at the start, middle and end, with no extra trailing answer;
- 600 seeded random lines over several alphabets, cross-checked against a
  brute-force substring search;
- long lines at the stated limits (5,000 equal characters, a 4,999
  character palindrome, alternating characters, one different character
  among repeats) and a 20,000-line file, with a time bound.

The public examples from the competition kit (`babad`, `cbbd`,
`forgeeksskeegfor`, `a`, and an empty line, answering 3, 2, 10, 1, 0, plus
the 40-line practice file) also pass unchanged.

## License

MIT — see `LICENSE`.

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/wisnugeraha/mf22-palindrome/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/wisnugeraha/mf22-palindrome/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

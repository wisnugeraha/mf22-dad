// Longest palindromic substring length, one answer per input line.
//
// The grader puts the single test file in /input/<id>.in and reads the
// answers from /output/<id>.out. Characters are compared exactly as
// written (printable ASCII, case-sensitive, spaces and punctuation count),
// so the program works directly on the file bytes: one byte is one
// character, and LF (10) is the only line separator.
//
// Manacher's algorithm finds, for every centre, the radius of the longest
// palindrome around it in overall linear time. Odd-length palindromes
// (d1) and even-length palindromes (d2) are handled in two passes, and
// only the greatest length is kept -- the task asks for the length alone,
// so ties between substrings do not matter.

const fs = require("node:fs");
const path = require("node:path");

// Radius arrays are reused across lines and grown only when a longer line
// than any seen so far arrives.
let d1 = new Int32Array(1024);
let d2 = new Int32Array(1024);

function ensureCapacity(n) {
  if (d1.length < n) {
    let size = d1.length;
    while (size < n) size *= 2;
    d1 = new Int32Array(size);
    d2 = new Int32Array(size);
  }
}

// Length of the longest palindromic substring of buf[start..end).
function longestPalindrome(buf, start, end) {
  const n = end - start;
  if (n <= 1) return n;
  ensureCapacity(n);
  let best = 1;

  // Odd lengths: d1[i] = number of palindromes centred at i, i.e. the
  // radius count, so the longest odd palindrome at i has length
  // 2 * d1[i] - 1. [l, r) is the rightmost-reaching palindrome so far.
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }

  // Even lengths: d2[i] = radius of the longest palindrome centred
  // between i - 1 and i, so its length is 2 * d2[i].
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }

  return best;
}

function main() {
  // Optional directory arguments exist only so the tests can run the
  // program against fixture folders; the grader passes none.
  const inputDir = process.argv[2] || "/input";
  const outputDir = process.argv[3] || "/output";

  const names = fs
    .readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  const inputName = names[0];
  const id = inputName.slice(0, -".in".length);
  const data = fs.readFileSync(path.join(inputDir, inputName));

  const answers = [];
  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      answers.push(longestPalindrome(data, lineStart, i));
      lineStart = i + 1;
    }
  }
  // Every line ends with LF, so nothing after the last LF is a line.
  // If a file ever lacked the final LF, its last piece is still a line.
  if (lineStart < data.length) {
    answers.push(longestPalindrome(data, lineStart, data.length));
  }

  fs.mkdirSync(outputDir, { recursive: true });
  const text = answers.length === 0 ? "" : answers.join("\n") + "\n";
  fs.writeFileSync(path.join(outputDir, id + ".out"), text);
}

main();

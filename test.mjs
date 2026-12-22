// Tests for main.ts: known cases, a brute-force cross-check on seeded
// random lines, and long-line performance cases. Run with: node test.mjs

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
let failures = 0;

function check(name, condition, detail) {
  if (condition) {
    console.log("ok   " + name);
  } else {
    failures++;
    console.log("FAIL " + name + (detail ? " -- " + detail : ""));
  }
}

// Run main.ts once over the given lines (each written with a trailing LF)
// and return the answer lines it writes.
function run(lines) {
  const base = mkdtempSync(join(tmpdir(), "palindrome-test-"));
  try {
    const inputDir = join(base, "input");
    const outputDir = join(base, "output");
    execFileSync("mkdir", ["-p", inputDir]);
    writeFileSync(join(inputDir, "case.in"), lines.map((s) => s + "\n").join(""));
    const started = Date.now();
    execFileSync(process.execPath, [join(here, "main.ts"), inputDir, outputDir]);
    const elapsedMs = Date.now() - started;
    const text = readFileSync(join(outputDir, "case.out"), "utf8");
    const answers = text === "" ? [] : text.replace(/\n$/, "").split("\n").map(Number);
    return { answers, elapsedMs };
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
}

// Reference: check every substring. Only used on short lines.
function bruteForce(s) {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    for (let j = i + 1; j <= s.length; j++) {
      let ok = true;
      for (let a = i, b = j - 1; a < b; a++, b--) {
        if (s[a] !== s[b]) {
          ok = false;
          break;
        }
      }
      if (ok && j - i > best) best = j - i;
    }
  }
  return best;
}

// Known cases: empty, single character, even/odd winners, ties (only the
// length is reported), case sensitivity, spaces and punctuation counting.
const known = [
  ["", 0],
  ["a", 1],
  [" ", 1],
  ["aa", 2],
  ["ab", 1],
  ["  ", 2],
  ["babad", 3],
  ["cbbd", 2],
  ["forgeeksskeegfor", 10],
  ["racecar", 7],
  ["Abba", 2],
  ["abba", 4],
  [" aba ", 5],
  [" a b ", 3],
  ["A man, a plan, a canal: Panama", 3],
  ["noon at noon", 4],
  ["^a$", 1],
  ["aaaa", 4],
  ["abcbaXabcba", 11],
  ["abacdfgdcaba", 3],
  ["xyz", 1],
  ["aab", 2],
  ["baa", 2],
  ["abca", 1],
  ["", 0],
];
{
  const { answers } = run(known.map(([s]) => s));
  const expected = known.map(([, n]) => n);
  check(
    "known cases (" + known.length + " lines)",
    JSON.stringify(answers) === JSON.stringify(expected),
    "got " + JSON.stringify(answers) + " want " + JSON.stringify(expected)
  );
}

// Empty lines at the start, middle and end are lines with answer 0, and
// nothing after the final LF becomes an extra answer.
{
  const { answers } = run(["", "", "aa", ""]);
  check("empty lines kept, no extra line", JSON.stringify(answers) === "[0,0,2,0]",
    "got " + JSON.stringify(answers));
}

// Seeded random cross-check against brute force over several alphabets,
// including spaces and punctuation.
{
  let seed = 123456789;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const alphabets = ["ab", "abc", "aab ", "Ab a!,", "abcd"];
  const lines = [];
  for (let t = 0; t < 600; t++) {
    const alphabet = alphabets[t % alphabets.length];
    const length = Math.floor(rand() * 61);
    let s = "";
    for (let i = 0; i < length; i++) {
      s += alphabet[Math.floor(rand() * alphabet.length)];
    }
    lines.push(s);
  }
  const { answers } = run(lines);
  let mismatch = -1;
  for (let i = 0; i < lines.length; i++) {
    if (answers[i] !== bruteForce(lines[i])) {
      mismatch = i;
      break;
    }
  }
  check("600 seeded random lines match brute force", mismatch === -1,
    mismatch === -1 ? "" : "line " + JSON.stringify(lines[mismatch]) +
      " got " + answers[mismatch] + " want " + bruteForce(lines[mismatch]));
}

// Long lines at the stated limits: 5,000 equal characters, a 4,999
// character palindrome, alternating characters, one odd character among
// repeats, and 20,000 short lines. All must finish far inside 3 seconds.
{
  const half = "a" + "ab".repeat(1249);
  const lines = [
    "a".repeat(5000),
    half + "z" + [...half].reverse().join(""),
    "ab".repeat(2500),
    "a".repeat(1500) + "b" + "a".repeat(3499),
    " ".repeat(5000),
    "~".repeat(4999),
  ];
  const { answers, elapsedMs } = run(lines);
  const expected = [5000, 4999, 4999, 3499, 5000, 4999];
  check("long lines (" + elapsedMs + " ms)",
    JSON.stringify(answers) === JSON.stringify(expected) && elapsedMs < 3000,
    "got " + JSON.stringify(answers) + " want " + JSON.stringify(expected));
}
{
  const lines = [];
  for (let i = 0; i < 20000; i++) {
    lines.push(i % 13 === 0 ? "" : "abca".repeat((i % 15) + 1));
  }
  const { answers, elapsedMs } = run(lines);
  check("20,000 short lines (" + elapsedMs + " ms)",
    answers.length === 20000 && elapsedMs < 3000,
    "got " + answers.length + " answers");
}

if (failures > 0) {
  console.log(failures + " test group(s) failed");
  process.exit(1);
}
console.log("all tests passed");

#!/usr/bin/env python3
"""Text From Dad — writes one dad-text reply to /output/entry.txt.

The line: a dad refuses repayment by phone-payment and settles the debt
the old way — Saturday labour, holding the flashlight wrong, exactly
like childhood. Signed the way dads sign texts, as if it were a letter.

Usage:
    python3 -P -s main.py            # writes /output/entry.txt
    python3 -P -s main.py out.txt    # writes to that file (local test)
    python3 -P -s main.py some/dir   # writes some/dir/entry.txt

The entry is a single line of at most 160 characters, written as UTF-8
with no trailing newline. No dependencies, no network, no input.
"""

import sys
from pathlib import Path

LINE = (
    "Don't Venmo me. Come Saturday and hold the flashlight wrong "
    "for an hour like old times. Then we're even. -Dad"
)


MAX_LEN = 160


def validate(line: str) -> str:
    """Return `line` unchanged if it fits the competition rules.

    Rules: exactly one line (no newline characters), non-empty after
    stripping, and at most MAX_LEN characters long. Raises ValueError
    with a readable reason instead of a bare assert, so a bad edit to
    LINE fails loudly before anything is written.
    """
    if "\n" in line or "\r" in line:
        raise ValueError("entry must be a single line, no newlines")
    if not line.strip():
        raise ValueError("entry must not be empty")
    if len(line) > MAX_LEN:
        raise ValueError(f"entry is {len(line)} chars, limit is {MAX_LEN}")
    return line


DEFAULT_OUT = Path("/output/entry.txt")


def resolve_output(argv: list[str]) -> Path:
    """Work out where to write from the command line.

    No argument: the competition default, /output/entry.txt.
    One argument naming an existing directory (or ending in a slash):
    entry.txt inside it. One other argument: that exact file path.
    Anything more is a usage error rather than a silent guess.
    """
    if not argv:
        return DEFAULT_OUT
    if len(argv) > 1:
        raise SystemExit(f"usage: main.py [output-file-or-dir], got {argv!r}")
    target = Path(argv[0])
    if target.is_dir() or argv[0].endswith("/"):
        return target / "entry.txt"
    return target


def main() -> None:
    line = validate(LINE)
    out = resolve_output(sys.argv[1:])
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(line, encoding="utf-8")


if __name__ == "__main__":
    main()

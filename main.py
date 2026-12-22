#!/usr/bin/env python3
"""Text From Dad — writes one dad-text reply to /output/entry.txt.

The line: a dad refuses repayment by phone-payment and settles the debt
the old way — Saturday labour, holding the flashlight wrong, exactly
like childhood. Signed the way dads sign texts, as if it were a letter.
"""

import sys
from pathlib import Path

LINE = (
    "Don't Venmo me. Come Saturday and hold the flashlight wrong "
    "for an hour like old times. Then we're even. -Dad"
)


def main() -> None:
    assert 1 <= len(LINE) <= 160, len(LINE)
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/output/entry.txt")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(LINE, encoding="utf-8")


if __name__ == "__main__":
    main()

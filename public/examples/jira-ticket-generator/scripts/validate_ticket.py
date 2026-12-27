#!/usr/bin/env python3
"""Validate the structure of a generated Jira ticket.

Exit codes: 0 = valid, 1 = ticket has problems, 2 = wrong usage or unreadable file.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

COMMON = ["Acceptance Criteria", "Open Questions"]
SECTIONS = {
    "bug": ["Description", "Environment", "Steps to Reproduce", "Expected Result", "Actual Result"] + COMMON,
    "story": ["User Story", "Context", "Out of Scope"] + COMMON,
    "task": ["Goal", "Work Items"] + COMMON,
}
MAX_SUMMARY = 120
MIN_CRITERIA = 2


def parse_sections(text: str) -> dict[str, str]:
    """Map each '## Heading' to the text below it."""
    parts = re.split(r"^##[ \t]+(.+?)[ \t]*$", text, flags=re.MULTILINE)
    return {name: body.strip() for name, body in zip(parts[1::2], parts[2::2])}


def validate(text: str, ticket_type: str) -> list[str]:
    problems: list[str] = []
    label = ticket_type.capitalize()

    title = re.search(rf"^# \[{label}\] (.+)$", text, flags=re.MULTILINE)
    if not title:
        problems.append(f"Missing title. Expected a line '# [{label}] <summary>'.")
    elif len(title.group(1)) > MAX_SUMMARY:
        problems.append(f"Summary has {len(title.group(1))} characters, the limit is {MAX_SUMMARY}.")

    sections = parse_sections(text)
    for name in SECTIONS[ticket_type]:
        if name not in sections:
            problems.append(f"Missing section '## {name}'.")
        elif not sections[name]:
            problems.append(f"Section '## {name}' is empty.")

    criteria = re.findall(r"^- \[[ x]\] \S", sections.get("Acceptance Criteria", ""), flags=re.MULTILINE)
    if len(criteria) < MIN_CRITERIA:
        problems.append(f"Found {len(criteria)} acceptance criteria ('- [ ] ...'), at least {MIN_CRITERIA} are required.")

    for placeholder in re.findall(r"\{\{.*?\}\}", text):
        problems.append(f"Unfilled placeholder: {placeholder}")
    return problems


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate the structure of a Jira ticket.")
    parser.add_argument("--type", required=True, choices=sorted(SECTIONS), help="ticket type")
    parser.add_argument("--file", default="-", help="path to the ticket, '-' reads stdin (default)")
    args = parser.parse_args()

    try:
        raw = sys.stdin.buffer.read() if args.file == "-" else Path(args.file).read_bytes()
        text = raw.decode("utf-8-sig").replace("\r\n", "\n")
    except (OSError, UnicodeDecodeError) as error:
        print(f"Cannot read ticket: {error}", file=sys.stderr)
        return 2

    problems = validate(text, args.type)
    print(json.dumps({"valid": not problems, "problems": problems}, ensure_ascii=True, indent=2))
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

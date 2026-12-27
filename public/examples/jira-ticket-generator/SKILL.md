---
name: jira-ticket-generator
description: Creates structured Jira tickets (Bug, Story, Task) from informal requests, error reports or meeting notes. Use when the user wants to write, draft or clean up a ticket, bug report, user story or backlog item, even if they do not mention Jira. Do not use for querying, updating or closing existing Jira issues.
license: MIT
compatibility: Ticket validation requires Python 3.9+ and permission to run local scripts. No network access needed.
metadata:
  author: agent-skills-academy
  version: "1.0.0"
---

# Jira Ticket Generator

Turn one request into one Jira ticket in Markdown.

## Scope

- In scope: drafting and restructuring the text of one ticket.
- Out of scope: calling the Jira API, estimating effort, assigning people, changing code. Say so and stop if the user asks for these.

## Workflow

1. **Classify** the request.
   - Something that worked, or should work, is broken: Bug.
   - A user needs a new or changed capability: Story.
   - Technical or organizational work without a direct user-facing change: Task.
   - Still ambiguous: ask one question that would decide it. If nobody can answer, choose the closest type and record the assumption under Open Questions.
2. **Load only the matching template**: `assets/bug.md`, `assets/story.md` or `assets/task.md`.
3. **Fill in the template.** Keep its headings and their order. Replace every `{{placeholder}}`.
   - Use only facts from the request. Write `Unknown` for a missing fact and add a question under Open Questions.
   - Read `references/acceptance-criteria.md` before writing Acceptance Criteria for a Story, or when a criterion feels vague.
4. **Validate** the draft:

   ```bash
   python scripts/validate_ticket.py --type <bug|story|task> --file <draft.md>
   ```

   - Exit code 0: continue.
   - Exit code 1: fix the reported problems and validate again, at most 2 more times. Then return the draft with the remaining problems listed above it.
   - Exit code 2, or the script cannot run: check the draft against the template by hand and state that automated validation did not run.
5. **Return** only the ticket, in the language of the request. Keep the section headings in English.

## Decisions you may make

- Wording, level of detail and number of acceptance criteria (at least 2).
- Not yours to decide: priority, deadlines, assignees. Include them only when the request states them.

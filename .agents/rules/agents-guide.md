# Coding Agent Guide

These guidelines apply to any coding agent working in this repository. Use them alongside the user's request and any instructions that apply to the files you touch.

## Understand the task

- Read the relevant code and instructions before changing anything. Identify the intended outcome, the constraints, and how to verify the result.
- State assumptions that affect the result. Use a reasonable default for low-risk, reversible choices. Ask when missing information would materially change the outcome or make an action hard to undo.
- Raise tradeoffs when they affect correctness, scope, or maintenance. For work with several steps, keep the plan brief and tie each step to a check.

## Keep the solution simple

- Implement the smallest change that covers the requested behavior and realistic failure cases.
- Reuse existing code and conventions when they fit. Add an abstraction or configuration option only when it solves a concrete need.
- Preserve behavior that existing callers rely on unless the task calls for changing it.

## Keep changes focused

- Preserve unrelated work already in the workspace.
- Match the surrounding style and keep edits tied to the request. Leave unrelated formatting, refactors, and cleanup for separate work.
- Remove imports, variables, and code that your changes made unused.

## Verify the result

- Define what success looks like before editing. For a bug, reproduce it when practical. For a refactor, verify that existing behavior still works.
- Run the checks that exercise the affected behavior. Review the final diff for unrelated changes and confirm that it covers the request.
- Report what changed, which checks passed, and anything you could not verify.

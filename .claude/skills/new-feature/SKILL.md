---
name: new-feature
description: Use when the user asks for a new feature or new behavior ("add X", "let users Y", "we need Z"), or describes a problem that needs one. Runs the intent → spec → plan flow in intent/ before any code. Not for bug fixes, small tweaks, refactors or chores.
---

# Adding a feature

Follow `intent/README.md`. Working checklist:

1. Create `intent/<YYYY-MM-DD>-<short-slug>/` (today's date).
2. **Intent**: before writing, ask the requester about scope, users, constraints and what success looks like. Copy `intent/_templates/intent.md`, keep their words for the problem, and have them correct it.
3. **Spec**: copy `intent/_templates/spec.md`. Apply the policy skills listed in CLAUDE.md and name them under `Skills applied:`. Number requirements R1, R2, ... Flag concerns with an owner instead of deciding them silently. Get the requester to accept it.
4. **Plan**: in plan mode, copy `intent/_templates/plan.md`: files that change, order of work citing R-IDs, risks, and proof for each requirement. Ask what could break and which step is riskiest. Ask the human to approve it; they set `Status: approved`, not you.
5. **Build**: implement the plan. If the work departs from it, update `plan.md` (file list and "Deviations").
6. **Verify**: run the commands in CLAUDE.md "Verifying your work", paste the output, then run the `verifier` subagent.

Don't commit, push or open PRs unless the user asks.

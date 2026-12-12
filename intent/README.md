# Adding features: the intent process

New features start as written intent before any code: what the problem is, what "done" means, and a plan a human has agreed to. Bug fixes, small tweaks, refactors and chores don't need any of this; just do them.

## One folder per feature

```
intent/
  _templates/                     copy from here
  2026-12-13-creator-follow/      YYYY-MM-DD-short-slug
    intent.md                     the problem, in the requester's words
    spec.md                       numbered requirements R1, R2, ... and the design
    plan.md                       files that change, order of work, risks, proof
```

## The flow

1. **Intent**: the requester describes the problem. Claude asks about scope, users, constraints and what success looks like, then writes `intent.md`. The requester corrects it.
2. **Spec**: Claude turns the intent into `spec.md`, with numbered requirements, the design, how each constraint is met, open questions, and concerns with an owner. Apply this repo's policy skills (listed in CLAUDE.md). The requester or a lead accepts it.
3. **Plan**: in plan mode, Claude writes `plan.md` from intent and spec: the files that change, the order of work citing R-IDs, risks, and proof (which test or check shows each requirement works). Iterate until someone who never saw the conversation could build from it. A human approves it (`Status: approved`).
4. **Build and verify**: implement, keep `plan.md` in step if the work departs from it, and run the checks in CLAUDE.md's "Verifying your work" section. Use the `verifier` subagent before calling it done.
5. **Learn**: if Claude makes the same mistake twice, add a line to CLAUDE.md's "Things Claude gets wrong" section.

Committing, branching and pushing are up to you, as before.

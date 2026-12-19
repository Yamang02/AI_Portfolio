---
name: ep
description: Use only when the user explicitly invokes EP or ep to discuss and author or materially revise an Epic and its Phase documents.
---

# EP — Epic Authoring

An Epic is written so that **each Phase document can be handed to one implementation agent**, several Phases can run in parallel, and a later Phase can be continued by any agent: a fresh one or one that did an earlier Phase. Its first job is that execution flow. Goals, ownership and verification support it; they do not replace it.

Use Epic only when the work crosses multiple domains/layers, needs multiple independently verifiable slices, or requires staged migration and broad integration/regression verification. A narrow single item goes to `br`.

## Epic directory layout

```text
docs/epic/E##.YYYY-MM-DD_<epic-name>/
  Readme.md             map: goal, Phase graph, Epic-wide decisions
  P##.<phase-name>.md   one agent handoff unit each
```

No other handoff, memo, prompt or shared-state files. An agent is launched with `/imp` on the Phase document itself. Root `docs/epic/README.md` holds authoring rules only; never maintain an Epic status list there.

## Phase = agent handoff unit

A Phase is cut so one agent can finish it in one run. Split where the files an agent edits diverge or the code and SSOT it must read differ; merge when one agent continuing is clearly better. Parallel versus sequential follows from this cut: Phases with disjoint edit ownership and no code dependency run in parallel.

A Phase document is self-sufficient and **agent-agnostic**. It never names who executes it. A fresh agent can start from it, and an agent that already did an earlier Phase can continue from it without re-deriving anything. State what is needed in the Phase's own sentences; do not make a required fact depend on following a link to another Phase.

Required sections, in reading order:

1. **Status and handoff header** — blocking Phases, successor Phases, parallel/conditional/sequential, owned files, files it must not edit and who owns them.
2. **Read first** — the minimum SSOT and code locations.
3. **Input contract** — what must be true before starting, in checkable form (type exists, function exported, route registered, command succeeds). Split by predecessor Phase and name where to read its result (that Phase's Handoff record). A continuing agent verifies the Phases it did itself and reads the others.
4. **Goal and Ownership & Boundaries** — per `implementation-plan-authoring`.
5. **Tasks** — written against the input contract only, not against a predecessor's implementation details. Each Task has blocking dependencies and parallel/conditional/sequential mode.
6. **Output contract** — what successor Phases may rely on.
7. **Handoff record** — filled by the implementing agent when it finishes, **including an agent that remembers the work**: what was built, deviations from the plan, open issues, commands run with exit codes. If reality differs from the plan, fix the Output contract and mark affected successor Phases. It is the only place plan and reality are reconciled.
8. **`## 사용자 검증`** — non-gating rows for running-app observation by the user.

Leave Handoff record empty and all status unchecked when authoring.

## Epic Readme

Holds only the map: goal, Authority, non-goals, Epic-wide decisions and contracts stated once, and the execution table (below). No Task bodies.

Execution table, placed immediately after status:

| Phase | Blocked by | Mode | Owned files / scope | Continuation candidate |
|---|---|---|---|---|

- *Continuation candidate* is a hint with a reason (shared files or contract), never an assignment. Leave blank when none.
- List read-only investigations or user decisions that can start before any dependency, and start risky ones first, so a false premise surfaces before dependent work.
- List exclusive resources with a single coordinating owner: public exports, route registration, generated clients, manifests/lockfiles, installs, Product/Dev SSOT, shared check/build output. Parallel Phases must not edit them; they record the needed change as a request in their Handoff record. Merging parallel results belongs to the first Task of the first Phase after the join, with its owner named.
- Name the integration point. The integrating agent inspects the combined diff and runs the affected checks before updating status. A subagent completion message is not evidence.
- Do not invent parallelism. If slices share state, mark them sequential and name the shared state.
- Keep the Readme table, Phase headers and Task dependencies consistent whenever scope changes.

A common shape is contract Phase (sequential) → parallel Phases → integration Phase; use it only when it fits. A contract Phase may include a fake producer (for example a fixture adapter behind the real interface) so consumers can build and check alone.

## Workflow

1. Inspect `docs/backlog.md`, relevant Product/Dev SSOT, code, and active Epic directories (not `docs/epic/archive/`).
2. Route narrow single items to `br`.
3. Settle goals, constraints, non-goals, architecture boundaries, and acceptance intent. Ask the user about scope decisions that change the Phase cut.
4. Cut Phases as agent handoff units and design the execution table.
5. Use `epic-lifecycle` to create or revise `docs/epic/...`.
6. Use `implementation-plan-authoring` to write executable Tasks inside the owning Phase, including its SSOT consistency check against `docs/product/**` and `docs/dev/**`. Do not create a duplicate standalone Brief.
7. Use `test-selection-and-verification` to name the automated checks each Phase closes with (the affected stack's check, build and tests for the logic the Phase owns). Running-app observation (viewport, theme, keyboard, motion, visual comparison with design boards) goes to the Phase's `## 사용자 검증` rows and does not gate Phase completion.
8. Leave implementation and completion status unchecked until separately verified.

Current implementation is read from code. Product/Dev SSOT provides durable meaning and rules. Do not depend on retired capability ledgers, As-Is inventories, or old document paths.

## Ownership in the Epic

Record cross-Phase responsibility and contract boundaries once in the Epic README when they govern the whole Epic. Every Phase that creates or relocates responsibilities must contain the concrete **Ownership & Boundaries** section defined by `implementation-plan-authoring`, with owner, ownership dimension, upstream authority/public contract, consumer/adapter and unresolved gaps. Include owner conformance in applicable Task acceptance and re-check during implementation via `plan-execution-checkpoints`.

Architectural responsibility ownership (who owns the behavior) is distinct from agent/file edit ownership (who may touch which files). Do not duplicate durable Product/Dev rules in Workflow.

## Boundaries

- Do not implement code while only authoring the Epic.
- Do not archive or mark completion without evidence.
- Do not create or switch branches unless explicitly requested.

---
## Documentation governance

Creating, moving, or materially updating `docs/dev/**` requires loading and following `dev-documentation-governance`; verify changed Markdown links and only run documented checks.

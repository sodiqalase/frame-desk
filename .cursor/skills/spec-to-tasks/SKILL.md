---
name: spec-to-tasks
description: Break a frontend spec into small, ordered, independently implementable tasks with acceptance criteria. Use when someone has a spec, design doc or detailed ticket and wants to plan the work, split it into tickets or PRs, or asks what to build first, even if they don't say "tasks".
---

# Spec to Tasks

Turn a spec into tasks that a developer or agent can each finish without rereading the whole spec or making design decisions. Write the plan only — do not change application code.

---

## 1. Read first

Before writing a single task, read:

- The whole spec. If it already has a task list, treat it as a draft to split and verify.
- `AGENTS.md` — role, principles, verification commands.
- Every `.cursor/rules/*.mdc` file that applies to the work (see the rules table in `AGENTS.md`).
- The codebase — find what already exists and can be reused. Run a quick search for related types, hooks, components and constants before proposing new ones.

---

## 2. Check readiness

Before slicing, list every open question, contradiction or missing contract. For each one:

- **Blocking** — the answer would change the architecture, file structure or scope. Mark affected tasks **Blocked**, state the question and who can answer. Do not guess.
- **Non-blocking** — a sensible default exists. Apply it, label it an assumption and carry on.

Proposed API shapes, mock data or GraphQL operations stay labelled **PROPOSED** so they aren't mistaken for confirmed contracts. They can be mocked and built against immediately.

---

## 3. Slice

Order tasks by dependency:

1. **Foundations** — TypeScript types, `as const` constants, GraphQL schema, `MockLink` / mock handlers, Apollo `InMemoryCache` config, route paths.
2. **One thin end-to-end path** — the minimum a user can actually see and interact with. Prefer a vertical slice over horizontal layers.
3. **Remaining behaviour** — one slice at a time: filters, mutations, empty states, error states, failure scenarios.
4. **Wiring and polish** — routes, dev panel, error boundaries, accessibility sweep, README.

### A task is the right size when it:
- Does one thing and fits in one reviewable PR (aim for 1–5 source files plus tests)
- Takes about half a day or less
- Leaves the app building and all tests passing when it merges
- Can be verified in isolation — its "done when" criteria can be checked without running later tasks

**Split** a task that needs "and" to describe it.  
**Merge** tasks that cannot be verified alone.  
**Accessibility and tests belong in the same task as the behaviour** — never deferred to a later clean-up task.

### File placement rules (non-negotiable before writing paths)
- `app/` — providers, layouts, routes, error boundaries, the dev panel. No business logic.
- `modules/<domain>/<feature>/` — feature components, `api/` hooks, `hooks/`, `utils/`, `components/`, `constants.ts`, `types.ts`.
- `modules/<domain>/shared/` — code shared by two or more features in the same module.
- `shared/` — domain-free code: generic components, hooks, utils, `lib/` (Apollo client, storage, cookies), `config/`.
- `tests/factories/` — prototype-based data factories. One file per entity.
- `tests/render.tsx` — custom render wrapper with all providers.

All files and folders use **kebab-case**. Exported names use TypeScript casing. See `feature-structure.mdc` and `architecture.mdc`.

---

## 4. Write

Save to `docs/tasks/<feature>-tasks.md`.

Start with a **master checklist** of all tasks in dependency order:

```md
## Tasks

- [ ] T1: ...
- [ ] T2: ...
- [ ] T3: ...
```

Then one block per task:

```md
### T3: Show the content list
**Status:** Ready | Blocked — _reason and who can answer_
**Covers:** R1, R2
**Depends on:** T1, T2
**Files:**
- `src/modules/content/content-list/content-list.tsx` (new)
- `src/modules/content/content-list/api/use-workspace-content-api.ts` (new)
- `src/modules/content/content-list/components/content-table/content-table.tsx` (new)

**Do:**
- Concrete, ordered steps — no vague "implement the component"
- State which mock flag or seed data to use
- Call out any `as const` constants to add to `constants.ts`
- Note which `@base-ui/react` primitives to use for interactive widgets
- Note which prototype factory to create or extend in `tests/factories/`

**Done when:**
- Given [setup], when [action], then [observable result]
- `pnpm typecheck`, `pnpm lint` and `pnpm test` pass
- Keyboard: [specific keyboard behaviour verified]
- Screen reader: [role/name/state announced correctly]

**Out of scope:** What a later task handles — be explicit so the implementer doesn't over-build
```

### Rules for writing "Done when"

Write every criterion as an observable behaviour, not an internal state check:

| ❌ Weak | ✅ Good |
|---|---|
| "Component handles errors" | "Given the server returns a network error, when the list loads, then an error card renders with a 'Try again' button that re-fires the query" |
| "Publish button is disabled" | "Given `processingStatus = PROCESSING`, the Publish button has `aria-disabled='true'` and a tooltip reading 'Content is still processing'" |
| "Cache is updated" | "Given a successful save, the new title appears in the content list without a full page reload" |

Always include:
- At least one test criterion: "The [unit/integration] test in `__tests__/<file>.test.tsx` passes"
- One accessibility criterion for every interactive element added

### GraphQL / Apollo specifics
- New queries and mutations: include the operation name, variables, expected shape and which mock flag covers each error case.
- Cache changes: state which `keyFields` apply and whether the task evicts, refetches or writes directly.
- Failure scenarios (Scenarios A–D): each gets its own task; each mock flag must be named and demonstrated.

### TypeScript specifics
- New domain values go in `constants.ts` as `as const` objects — not TS `enum`.
- New shared types go in `types.ts` beside their feature; move to `shared/` only when a second feature needs them.
- No `any`, no `as` assertions. If a type must be validated at a boundary (API response, `localStorage`), state where the validation lives.

---

## 5. Check before handing over

- [ ] Every requirement from the spec maps to at least one task.
- [ ] Every task traces to a requirement ID or a stated technical need.
- [ ] No task depends on a later one.
- [ ] Every task has at least one test criterion and one accessibility criterion.
- [ ] All file paths follow `architecture.mdc` and `feature-structure.mdc`.
- [ ] No invented endpoint, type or behaviour appears as fact — assumptions are labelled.
- [ ] Every data-driven view has tasks covering its loading, empty and error states.

---

Finish with:
- **Task count** (total, ready, blocked)
- **What is blocked** and who needs to answer
- **Which task to start with** and why

When asked to implement, do one task at a time: implement it, run `pnpm typecheck && pnpm lint && pnpm test`, tick it off, report what changed and what you could not verify — then wait before moving to the next task.

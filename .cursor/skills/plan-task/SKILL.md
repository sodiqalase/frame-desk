---
name: plan-task
description: Pick up a development task, write a detailed implementation plan covering data flow, component architecture, API integration, accessibility and tests, get the user's approval, then implement it. Use whenever the user asks to pick up, start, work on, plan or implement a task or ticket, even if they don't mention planning.
---

# Plan a Task

Plan first. Implement only after the user approves the plan.

**Until the plan is approved, the only file you may create or edit is the plan document itself.**

---

## 1. Pick up the task

- Use the task the user names. If none is given, take the first unblocked task in `docs/tasks/` whose dependencies are met and announce which one you picked.
- Read the task block and all spec sections it references (`docs/specs/framedesk-frontend-spec.md`).
- Read `AGENTS.md` and every `.cursor/rules/*.mdc` file relevant to the work:

| You are about to… | Read |
|---|---|
| Decide where code belongs | `architecture.mdc` |
| Create or name files and folders | `feature-structure.mdc` |
| Write TypeScript | `typescript.mdc` |
| Name variables, functions or props | `variable-naming.mdc` |
| Create or change components | `components.mdc` |
| Add or change GraphQL queries or mutations | `query-keys.mdc` |
| Write or change tests | `testing.mdc` |

- Search the codebase for related types, hooks, components and constants before proposing new ones. Never duplicate what already exists.
- If the task is blocked by an unanswered dependency or missing contract, say why and stop. If an unclear point would change the architecture or scope, ask before writing the plan.

---

## 2. Write the plan

Save to `docs/plans/<feature>-<task-id>.md`. Keep it as short as the task allows. Write "Not applicable" for sections that don't apply — never skip the heading.

### Plan template

```md
# Plan: <Task ID> — <Task title>

**Status:** Draft — Revision 1
**Spec references:** <section names or requirement IDs>
**Task file:** docs/tasks/<feature>-tasks.md

---

## Goal and scope

**In scope:**
- <bullet per deliverable>

**Out of scope:** <what a later task handles — be explicit so the implementer doesn't over-build>

**Acceptance criteria:** (copied from the task block, do not paraphrase)
- Given [setup], when [action], then [observable result]

---

## Data flow

<!-- Mermaid diagram: user action → component → hook → Apollo / GraphQL → cache → UI update -->

```mermaid
sequenceDiagram
  participant User
  participant Component
  participant Hook
  participant ApolloCache
  participant MockLink

  User->>Component: clicks "Publish"
  Component->>Hook: calls mutate({ id })
  Hook->>MockLink: mutation PublishContent
  MockLink-->>Hook: { data: { publishContent: { id, status } } }
  Hook->>ApolloCache: writeFragment / evict
  ApolloCache-->>Component: re-renders with new status
```

**State location decisions:**

| State | Lives in | Reason |
|---|---|---|
| Server data | Apollo `InMemoryCache` | shared across components, invalidated on mutation |
| Form input | `useForm` (React Hook Form) | local, uncontrolled until submit |
| Modal open/close | component state | UI-only, not shared |
| Role / permissions | `RoleContext` in `app/providers/` | app-wide, simulated for assessment |

---

## Component architecture

<!-- Tree: mark each node as (new), (reused) or (changed) -->

```
<ContentDetailPage>              (new) — route entry point, owns page title + focus
  <ContentHeader />              (new) — title, status badge, action buttons
  <ContentBody />                (new) — fields, media preview
    <ProcessingGuard />          (reused) — wraps publish button, reads processingStatus
  <ContentStatusAnnouncer />     (new) — role="status", announces async state changes
```

**Component responsibilities and props:**

| Component | Responsibility | Key props |
|---|---|---|
| `ContentDetailPage` | Fetches data, sets `document.title`, moves focus | `workspaceId`, `contentId` |
| `ContentHeader` | Renders title, status badge, Publish / Edit CTAs | `content`, `onPublish`, `role` |
| `ProcessingGuard` | Disables + tooltips actions while `PROCESSING` | `status`, `children` |

---

## API integration

### GraphQL operations

<!-- One block per query or mutation -->

**Query: `GetContentDetail`**
```graphql
query GetContentDetail($workspaceId: ID!, $contentId: ID!) {
  content(workspaceId: $workspaceId, id: $contentId) {
    id
    title
    status
    processingStatus
    publishedAt
  }
}
```
- Variables: `{ workspaceId, contentId }` — sourced from route params.
- Expected shape: `{ data: { content: Content } }`.
- Error cases: `NOT_FOUND` → renders `<NotFound />`; network error → renders error card with retry.
- Mock flag: `MOCK_CONTENT_NOT_FOUND` for the 404 case.

**Mutation: `PublishContent`** _(PROPOSED — confirm with spec before merging)_
```graphql
mutation PublishContent($id: ID!) {
  publishContent(id: $id) { id status publishedAt }
}
```
- Optimistic update: set `status = PUBLISHED` immediately.
- On error: roll back optimistic update; show `role="alert"` toast.
- Cache: evict `ROOT_QUERY.content` on success so the list re-fetches.
- Mock flag: `MOCK_PUBLISH_TIMEOUT` for Scenario C (uncertain mutation outcome).

### Apollo cache config

```ts
// shared/lib/apollo-client.ts — keyFields to confirm
Content: { keyFields: ['id'] }
```

- Failure Scenario A (workspace race condition): handled by…
- Failure Scenario B (mid-session permission revocation): handled by…
- Failure Scenario C (mutation timeout): handled by…
- Failure Scenario D (processing guard): handled by…

---

## UI states and accessibility

| State | What renders | Accessibility note |
|---|---|---|
| Loading | Skeleton with `aria-busy="true"` on the container | Screen reader hears "Loading…" |
| Empty / not found | `<NotFound />` with a "Back" link | Focus moves to the heading on mount |
| Error | Error card with "Try again" button, `role="alert"` | Announced immediately |
| Success | Full detail view | `document.title` updated; focus on `<main>` |
| Processing | Publish button has `aria-disabled="true"` + tooltip | Tooltip text: "Content is still processing" |
| Submitting | Button shows spinner, `aria-label="Publishing…"` | No duplicate announcements |

**Keyboard flow:**
1. Tab to Publish → Enter → spinner → success toast.
2. Escape closes any open dialog and returns focus to trigger.
3. Skip link jumps to `<main id="main-content">`.

---

## Files

| Path | Action | Why |
|---|---|---|
| `src/modules/content/content-detail/content-detail-page.tsx` | new | route entry point |
| `src/modules/content/content-detail/api/use-content-detail-api.ts` | new | query + mutation hooks |
| `src/modules/content/content-detail/components/content-header/content-header.tsx` | new | header UI |
| `src/modules/content/content-detail/components/content-header/types.ts` | new | `ContentHeaderProps` |
| `src/modules/content/content-detail/types.ts` | new | domain types for this feature |
| `src/modules/content/content-detail/constants.ts` | new | `as const` status/action constants |
| `src/modules/content/content-detail/__tests__/content-detail-page.test.tsx` | new | integration test |
| `src/tests/factories/content.ts` | new | prototype factory for `Content` |
| `src/app/routes/router.tsx` | changed | add detail route |

All paths use **kebab-case**. Exported names use TypeScript casing. Confirm against `feature-structure.mdc` and `architecture.mdc` before writing.

---

## Tests

| Test | Maps to criterion |
|---|---|
| Renders title and status from mock data | AC1 |
| Calls `PublishContent` mutation on button click | AC2 |
| Disables Publish with tooltip when `processingStatus = PROCESSING` | AC3 (Scenario D) |
| Shows error card and retry on network failure | AC4 |
| Announces status change with `role="status"` | AC5 |
| Keyboard: Tab → Enter publishes | AC6 |

**Factory usage:**
```ts
import { createContent } from '@/tests/factories/content';

const processingContent = createContent({ processingStatus: processingStatus.Processing });
const publishedContent  = createContent({ status: contentStatus.Published });
```

---

## Decisions and risks

| Decision | Chosen | Alternative | Reason |
|---|---|---|---|
| Optimistic update | Yes | Refetch after success | Faster perceived response; rollback covers errors |
| State for modal | Component state | URL param | Modal is UI-only, no deep-link requirement in spec |
| `ProcessingGuard` ownership | `shared/components/` | inline in feature | Two features will need it — confirm before moving |

**Risks:**
- `PublishContent` mutation shape is **PROPOSED** — verify against `graphql-mocks.ts` before coding.
- Role-based Publish visibility is in the spec but `RoleContext` shape is not fully confirmed.

---
```

---

## 3. Present for review

In chat, include:

1. **Approach in one sentence** — what this task delivers and how.
2. **The Mermaid data-flow diagram** (inline in chat, not just linked).
3. **Decisions needing input** — anything marked PROPOSED or uncertain.
4. **The plan path** — `docs/plans/<feature>-<task-id>.md`.

Then ask the user to approve or request changes, and **stop**. Do not write any application code yet.

---

## 4. Revise

On feedback:
- Update the same file, raise the revision number, and add a "What changed" note at the top.
- Answer questions in chat without treating any answer as approval.
- Ask again after every revision. Approval must be explicit: "approved", "go ahead", "looks good, ship it."
- "Looks good, but change X" means revise first, not implement with a tweak.

---

## 5. Implement

Start only on **clear, explicit approval** of the latest revision.

### Before writing code
- Set plan status to `Approved — Revision N`.
- Re-read every rule file listed in Step 1 for the work you are about to do.

### As you code
- Follow the plan exactly. For each file, check:
  - **Architecture**: `app/` has no business logic; `modules/` does not import from `app/` or other modules; `shared/` has no domain knowledge.
  - **TypeScript**: no `any`, no `as` assertions, no TS `enum`. Use `as const` for constant objects with a derived `type` alias.
  - **Components**: types in `types.ts` not inline; loading/empty/error/success states handled; native elements first.
  - **Tests**: prototype factories for all test data; `getByRole` before any other query; `userEvent` over `fireEvent`; `findBy*` for async.
  - **Accessibility**: visible focus ring, correct ARIA roles, `document.title` updated, focus moved to `<main>` on navigation.
  - **GraphQL**: operation name matches the mock handler; `keyFields` in `InMemoryCache` match the query shape.

### Mid-implementation deviations

If the plan turns out to be wrong in a way that changes **data flow, component boundaries, or API shape**:
1. Stop coding immediately.
2. Add a "Deviation" section to the plan document with what changed and why.
3. Raise the revision number and re-present for approval before continuing.

A wording tweak or a file rename does not need re-approval — note it in the final report.

### Verification

After every file change, run:

```sh
pnpm typecheck && pnpm lint && pnpm test
```

All three must pass before moving to the next file. Never commit a failing typecheck or lint to unblock yourself.

### Tick the task

Tick the task in `docs/tasks/` **only** when every acceptance criterion in the plan is met and all three checks pass.

### Report

State:
- What changed (files created or modified).
- Any deviation from the approved plan and why.
- What you could not verify (e.g. screen reader behaviour, a mock not yet wired up).
- Follow-ups for the next engineer.

**Do not start the next task unless the user asks.**

# Architecture Decision Records

This file documents the significant architectural decisions made during the FrameDesk frontend assessment. Each record follows MADR-lite format: context, decision, consequences.

---

## ADR-1 — Three-layer module architecture (app → modules → shared)

**Status:** Accepted  
**Date:** 2026-12-12

### Context

A SaaS content management platform will grow new business domains over time (workspaces, billing, analytics). Without enforced boundaries, features start importing from each other, creating hidden coupling that makes refactoring, testing, and onboarding progressively harder. The common alternative — grouping by type (`components/`, `hooks/`, `utils/`) — scales poorly because it co-locates unrelated code and makes domain ownership unclear.

### Decision

Enforce a strict three-layer hierarchy with one-way dependencies:

```
app/        — wires the application (providers, routing, layouts)
modules/    — business logic and UI for one domain
shared/     — generic, domain-free primitives used by any layer above
```

Rules enforced by convention and linter:

- `app/` may import from `modules/` and `shared/`.
- `modules/` may import from `shared/` only.
- `shared/` imports from nothing above it.
- Two modules that need the same code promote it to `shared/`; they never import from each other.
- Module-to-module composition happens in `app/` via props or callbacks, never via direct import.

Within `shared/`, a further split between `utils/` (pure functions, no side effects) and `lib/` (browser APIs, storage, Apollo client, third-party integrations) keeps the boundary clear.

### Consequences

- **Positive:** Domain ownership is unambiguous. Adding a new module (e.g. `billing/`) does not require touching existing modules. Features are independently testable.
- **Positive:** The one-way import rule makes circular dependencies structurally impossible.
- **Negative:** Cross-cutting concerns require a deliberate `shared/` promotion step. The question "does this belong in shared?" must be answered consciously and may require a small refactor.
- **Negative:** Features that are genuinely tightly coupled across domains (e.g. a notification that references both content and workspace data) require careful boundary design upfront.

---

## ADR-2 — Custom ApolloLink mock layer instead of `MockedProvider`

**Status:** Accepted  
**Date:** 2026-12-12

**Relevant files:** `src/modules/content/shared/graphql-mocks.ts`, `src/shared/lib/graphql-mock-flags.ts`

### Context

Apollo's built-in `MockedProvider` matches operations against a pre-declared list of `{ request, result }` pairs. This works for simple query/mutation tests but cannot model the stateful, multi-step scenarios that this application requires:

- **Publish timeout:** A `PublishContent` mutation starts, never resolves, and 8 seconds later the UI must show an "uncertain" state.
- **Permission revocation mid-session:** A workspace permission changes after the user has already loaded the content list; the next mutation returns `PERMISSION_DENIED`.
- **Workspace-switch failure:** Switching workspaces fires a permissions query that fails; the previous workspace state must be preserved.
- **Role-based branching:** The same operation returns different payloads depending on the current user role.

Modelling these with `MockedProvider` would require deeply nested mock arrays, artificial delays via `Promise`, and test-specific setup that diverges from the development experience.

### Decision

Implement a single `ApolloLink` Observable (`mockLink`) that intercepts every GraphQL operation and dispatches it to a handler map keyed by `operationName`. Each handler reads from two sources of truth:

1. **`mockStore`** — a mutable in-memory `Map<workspaceId, ContentItem[]>` that persists across operations within a session, so mutations (update, publish) are reflected in subsequent queries.
2. **`scenarioFlag` registry** — a lightweight Set of active flags (`setScenarioFlag`, `hasScenarioFlag`, `clearAllFlags`) that handlers consult to branch into error or edge-case paths. The flag registry also exposes `setMockRole` / `getMockRole` for permission simulation.

The same `mockLink` is used by both the development Vite server (via `ApolloProvider` in `app/`) and by the Vitest test suite (via `createTestClient` in `src/test-utils/providers.tsx`). There is no separate mock configuration for tests.

```ts
// Activating scenario F (action forbidden) in a test:
setScenarioFlag(scenarioFlag.ActionForbidden);
// ... render and interact ...
afterEach(() => { clearAllFlags(); });
```

### Consequences

- **Positive:** The development server and tests share identical mock logic. A bug in a handler is visible in both environments simultaneously.
- **Positive:** Complex multi-step scenarios (timeout → uncertain state → clearUncertain) are reproducible deterministically with a single flag.
- **Positive:** No per-test mock boilerplate; tests are concise and focused on behaviour.
- **Negative:** Scenario flags are module-level (global) state. Every test suite that activates a flag must call `clearAllFlags()` in `afterEach` or risk polluting subsequent tests in the same worker.
- **Negative:** The mock layer must be kept in sync with the real GraphQL schema. A schema change that is not reflected in the mock will pass in CI but fail against a real backend.
- **Trade-off:** `mockStore` mutations persist across queries within a test. This is intentional (it makes the update-then-fetch flow realistic) but requires tests that modify content to either reset the store or use a unique item ID.

---

## ADR-3 — Apollo cache composite key `['id', 'workspaceId']` for `ContentItem`

**Status:** Accepted  
**Date:** 2026-12-12

**Relevant file:** `src/shared/lib/apollo-client.ts`

### Context

Apollo's `InMemoryCache` normalises objects by default using the `id` field as a cache key. `ContentItem` IDs in this application are assigned within the scope of a workspace — the same integer ID can legitimately identify different content items in different workspaces. Without a composite key, switching from workspace-alpha to workspace-beta could cause Apollo to serve stale workspace-alpha items to workspace-beta queries because the cache entries collide.

### Decision

Configure a composite `keyFields` policy for `ContentItem`:

```ts
new InMemoryCache({
  typePolicies: {
    ContentItem: {
      keyFields: ['id', 'workspaceId'],
    },
  },
})
```

This policy is applied in both `createApolloClient` (production) and `createTestClient` (tests) so test isolation reflects production behaviour exactly.

### Consequences

- **Positive:** Items from different workspaces are stored under distinct cache keys; switching workspaces never serves cross-workspace data.
- **Positive:** Optimistic updates and cache writes are workspace-scoped by construction.
- **Negative:** Every GraphQL fragment that selects `ContentItem` fields must include `workspaceId` in its selection set, or Apollo cannot construct the composite key and will fall back to `__ref` without normalisation. This is a schema-discipline requirement for all future query authors.
- **Negative:** `client.writeQuery` / `cache.modify` calls must pass `workspaceId` in the variables or the written object; omitting it silently creates a separate, unreachable cache entry.

---

## ADR-4 — Presentational / container component split

**Status:** Accepted  
**Date:** 2026-12-12

### Context

React components that mix data-fetching, state management, and rendering are expensive to test (require full provider trees for simple visual assertions), unstable under snapshot testing (a query shape change breaks unrelated visual tests), and slow to iterate on (changing a network call forces re-reading all rendering logic). The pattern also resists composition: a component tied to a specific Apollo query cannot be reused with different data sources.

### Decision

Every leaf component is strictly presentational: it receives data and callbacks as props and returns JSX only. Business logic, Apollo hooks, form state, and derived data live in a co-located sibling hook named `use-<component-name>.ts`.

```
content-metadata-form/
  content-metadata-form.tsx       ← presentational; calls useContentMetadataForm(props)
  use-content-metadata-form.ts    ← owns form state, Apollo mutation, error handling
  types.ts                        ← ContentMetadataFormProps, UseContentMetadataFormResult
```

The component calls exactly one hook and returns JSX. It has no `useState`, no `useEffect`, and no Apollo imports.

Container components (page-level orchestrators like `ContentList`, `ContentDetail`) are the only exception: they are allowed to call multiple hooks and compose presentational children, but they still return JSX without embedded logic.

### Consequences

- **Positive:** Presentational components are testable with `renderWithProviders` and simple prop objects — no Apollo mocking required for visual assertions.
- **Positive:** Hooks are testable with `renderHookWithProviders` without rendering any UI, making logic tests fast and focused.
- **Positive:** The same presentational component can be driven by a different hook in a future Storybook, test double, or redesign without touching the component file.
- **Negative:** Every stateful component requires two files instead of one. For very simple components (a badge, a skeleton) this split adds overhead without benefit; those components remain single-file.
- **Trade-off:** The `types.ts` co-location convention (props interface + hook result interface in one file per component) is necessary to prevent type definitions from leaking into `.tsx` files and causing circular import issues with the hook.

---

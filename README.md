# FrameDesk — Senior Frontend Engineer Assessment

A content management interface for FrameDesk, a fictional SaaS platform for media businesses. Built as a practical assessment for Circo.

---

## Getting started

**Prerequisites:** Node ≥ 20, pnpm ≥ 9

```bash
pnpm install
pnpm dev        # development server at http://localhost:5173
pnpm build      # production build
pnpm preview    # serve the production build locally
pnpm test       # run Vitest in watch mode
pnpm test --run # run once and exit (CI mode)
pnpm typecheck  # tsc --noEmit
pnpm lint       # ESLint
```

---

## What was built

| Task | Requirement                                                          | Status |
| ---- | -------------------------------------------------------------------- | ------ |
| 1    | Content list (search, filter, pagination, responsive table/card)     | ✅     |
| 1    | Content detail drawer with metadata edit                             | ✅     |
| 1    | Publish / unpublish                                                  | ✅     |
| 2    | Three roles — Owner, Editor, Viewer — with correct capability matrix | ✅     |
| 2    | Simulated role switcher in the top bar                               | ✅     |
| 2    | Interface adapts to role changes without full page reload            | ✅     |
| 3    | All GraphQL operations (7 total — 4 queries, 3 mutations)            | ✅     |
| 3    | Deterministic mock layer with scenario flags and role registry       | ✅     |
| 4    | All six failure scenarios (A–F) reproducible via UI controls         | ✅     |
| 5    | Automated tests covering ≥ 3 critical failure paths                  | ✅     |

---

## Architecture

### Layer structure

```
src/
├── app/          # wiring only — providers, layouts, routing, errors
├── modules/      # business domains (content/content-list, content/content-detail)
├── shared/       # domain-free utilities, hooks, lib, types
├── design-system/ # generic UI primitives
└── test-utils/   # shared render helpers and prototype factories
```

Dependencies flow strictly one way: `app → modules → shared`. Modules never import from each other; shared code that two modules need is extracted to `shared/` and must carry no domain knowledge.

### GraphQL mock layer

All GraphQL is mocked via a custom `ApolloLink` (`src/modules/content/shared/graphql-mocks.ts`). No backend is required.

The mock link:

- Dispatches on `operation.operationName` — no URL matching, no schema introspection required at runtime.
- Maintains an in-memory `mockStore` (a `Map<workspaceId, ContentItem[]>`) that mutations update, so the UI reflects changes within a session without a real server.
- Reads from a **scenario flag registry** (`src/shared/lib/graphql-mock-flags.ts`) to inject failure modes on demand. Flags are plain `Set<string>` entries toggled from the UI.
- Reads from a **mock role registry** to determine which permissions the current session has, allowing the `GetWorkspacePermissions` handler to return the right capability set without network round-trips.

### Apollo cache strategy

`ContentItem` is keyed by `['id', 'workspaceId']` in `InMemoryCache`. This prevents workspace-alpha items from colliding with workspace-beta items that happen to share a numeric ID suffix. Workspace data is fully isolated at the cache level — switching workspaces cannot cause one workspace's content to appear in another.

### Presentational / container split

Feature components are split into a presentational layer (pure render, props in → JSX out) and a logic layer (hooks). This makes components testable without mocking GraphQL and keeps the JSX free of business logic. The rule is enforced in `.cursor/rules/presentational-components.mdc`.

### Type colocation

Types are never declared inline inside `.tsx` or `.ts` source files. Each feature folder has a `types.ts` file for its public surface. This keeps types discoverable, importable by name, and free of coupling to component implementation details.

### Routing

All paths are defined once in `src/app/routes/paths.ts` and imported everywhere. Modules never construct path strings — they receive a path or callback from `app/`. Routes are lazy-loaded with `React.lazy`.

---

## Reproducing the failure scenarios

Open the app at `http://localhost:5173`. The **FlaskConical (⚗)** icon in the top-right opens the Scenario Controls panel. Each scenario has a toggle that enables the corresponding mock flag.

### Scenario A — Workspace switching race condition

**What it tests:** A delayed response from Workspace Alpha must not overwrite or expose its content within Workspace Beta.

1. Open the app on **Workspace Alpha** (default).
2. Open Scenario Controls (conical flask icon in the top-right) and enable **Scenario A** (marked "instant" — queries refetch immediately).
3. Click the **Workspace Beta** entry in the sidebar within 3 seconds.
4. Workspace Beta's content loads immediately. Alpha's delayed response arrives 3 s later and is silently dropped — the Beta view never shows Alpha content.

**How it works:** The `WorkspaceProvider` is keyed on `workspaceId` (`<WorkspaceProvider key={workspaceId} />`). When the workspace changes the provider remounts, discarding all in-flight queries from the previous workspace. Apollo's subscription is cancelled in the mock link's teardown function.

---

### Scenario B — Permission changes while detail is open

**What it tests:** A user's permissions change while a content item is open; the interface must adapt and correctly handle rejected publish attempts.

1. Make sure you are on **Owner** role (default).
2. Open any content item — the **Publish** button is visible.
3. Open Scenario Controls (conical flask icon) and enable **Scenario B** (on action).
4. Click **Publish**. The server returns `PERMISSION_DENIED`.
5. The `permission-revoked-banner` appears and the role is downgraded to Viewer in the client. The Publish button disappears.

Alternatively, use the **Role Switcher** in the top bar to switch from Owner → Editor → Viewer in real time without opening the scenario panel. The publish/edit controls respond immediately.

---

### Scenario C — Uncertain mutation outcome (network timeout)

**What it tests:** A publish operation reaches the server but the client never receives confirmation. The UI must not show an incorrect final state or blindly allow retrying.

1. Open any **Draft** content item as Owner.
2. Open Scenario Controls and enable **Scenario C** (on action).
3. Click **Publish**. The button shows a spinner.
4. After 8 seconds with no response, the `uncertain-mutation-banner` appears: _"Publish status is unknown."_
5. The Publish button re-enables for a retry, but the UI remains in the previous state (Draft) — it does not optimistically flip to Published.
6. Click **Re-check** in the banner to fire a fresh `GetContentDetail` query and resolve the actual server state before retrying.

---

### Scenario D — Content processing blocks publish

**What it tests:** A video still being processed must be blocked from publishing with clear UX.

1. Navigate to content item **alpha-7** or **beta-7** — both have `processingStatus: PROCESSING`.
2. The `processing-status-banner` is shown and the Publish button is replaced with a disabled state.
3. To test the server-side guard, open Scenario Controls, enable **Scenario D**, then toggle the item to a non-processing status (or open a different item) and attempt to publish — the server returns `CONTENT_NOT_READY`.

---

### Scenario E — Stale cached permissions (FORBIDDEN response)

This scenario demonstrates the gap between client-side permission checks and server authority.

1. As Owner, open a content item. The Publish button is visible (cached permissions say allowed).
2. Enable **Scenario E** in Scenario Controls (on action).
3. Click **Publish**. The backend returns `FORBIDDEN` despite the UI showing the button.
4. The app detects the mismatch, refetches permissions, and the Publish button disappears — the cache is now consistent with the server.

---

### Scenario F — Workspace switch network failure

1. Enable **Scenario F** in Scenario Controls.
2. Use the sidebar to switch to the other workspace.
3. The permission fetch fails. A toast notification appears with a **Retry** action. The workspace switcher reverts to the current workspace.

---

## Testing

```
pnpm test --run
```

The test suite covers:

**Test infrastructure**

- `renderWithProviders` delivers Apollo query data, URL params, and an independent cache per render call

**Router**

- Redirect from `/` to the default workspace, ContentList route, `?contentId=` search param, 404 for unmatched paths

**GraphQL mock layer**

- Scenario flag registry (set, clear, clearAll lifecycle)
- Mock role registry (default Owner, role switching)
- Workspace isolation — Alpha queries return only Alpha IDs, Beta queries return only Beta IDs
- Scenario C: `PublishContent` with `PublishTimeout` flag never resolves
- Scenario B: `PublishContent` returns `PERMISSION_DENIED` when flagged; succeeds otherwise

**Permissions utility**

- `canViewContent`, `canEditContent`, `canPublishContent`, `canUnpublishContent` for Owner, Editor, and Viewer roles

**Content list — integration**

- Loading skeleton, items render after query resolves, item count display, search empty state

**Content list — components**

- `ContentFilters`: search input binding, change handler, Clear filters button visibility and callback, Type/Status/Visibility filter controls present
- `ContentTable`: loading indicator, item titles/types/dates, processing badge, empty state (no content vs. no results), error state, retry, row press, status badge per item, pagination visibility, row actions dropdown, accessibility label
- `ContentCardList`: loading indicator, card press, processing badge, empty state variants, error state, retry, pagination, accessibility label
- `ContentStatusBadge`: Published, Draft, Scheduled, Archived labels; raw string fallback for unknown values

**Content list — hooks**

- `useContentFilters`: initial empty state, `hasActiveFilters` flag, per-field updates, `clearFilters`, immediate `localSearch` update, debounced search propagation, URL param hydration on load
- `useContentPagination`: defaults, `setPage`, `setPageSize` with page reset, URL param hydration, invalid value fallback
- `useContentDetailParam`: null when absent, hydrated from URL, `handleOpenDetail` sets param, `handleCloseDetail` removes param
- `useContentListApi`: loading state, workspace-alpha items, workspace-beta isolation, search and content-type filtering, `totalCount`

**Content detail — integration**

- Loading state, title render after query resolves, Publish button visible for Owner on Draft, not-found message for missing `contentId`

**Content detail — components**

- `ContentMetadataForm`: field render, title pre-fill, Save disabled when clean, enabled when dirty, title validation, successful save callback, `PERMISSION_DENIED` triggers revoked callback, server error shows alert, in-flight "Saving…" state
- `UncertainMutationBanner`: `role="status"`, heading, re-check button, disabled + "Checking…" while re-checking
- `PermissionRevokedBanner`: `role="alert"`, PERMISSION_DENIED heading, FORBIDDEN heading, dismiss callback
- `ProcessingStatusBanner`: `role="status"`, processing message, publish-unavailable message

**Content detail — hooks**

- `useMutationStatus`: initial `isUncertain` false, fast promise resolves cleanly, 8 s timeout sets `isUncertain` and rejects with `PUBLISH_TIMEOUT_ERROR`, `clearUncertain` resets state, `clearUncertain` cancels pending timeout
- `useContentActionsApi`: publish succeeds by default, `PERMISSION_DENIED` / `CONTENT_NOT_READY` / `FORBIDDEN` flags, unpublish succeeds by default, `UnpublishPermissionDenied` flag, `isSubmitting` idle state

---

## AI assistance disclosure

This project was developed with AI assistance (Cursor). The scope of assistance:

- **Scaffolding and boilerplate** — initial file structure, mock data seeding, design system component shells.
- **Refactoring guidance** — presentational/container split, type colocation, nested ternary elimination, breadcrumb extraction.
- **Spec-driven planning** — translating feature requirements into ordered, implementable task plans before writing any code.
- **Code generation** — implementing planned tasks across components, hooks, API layers, and tests after design decisions were made.
- **Documentation** — README and ADR prose drafted with AI and edited for accuracy.

All architectural decisions, data flow design, Apollo cache strategy, failure scenario design, accessibility choices, and test assertions were directed and reviewed by the candidate. AI output was treated as a junior engineer's draft — accepted, rejected, or substantially rewritten based on engineering judgment at every step.

---

## Known gaps and timebox notes

- **Thumbnails** — `thumbnailUrl` values are `picsum.photos` URLs; they load correctly in the browser but are not checked in tests.
- **Deployed preview** — not included; `pnpm build` produces a fully static build that can be deployed to any static host.
- **Real-time permission polling** — Scenario B requires a manual trigger (scenario flag or role switcher); a production system would use a WebSocket or polling mechanism.
- **Pagination** — cursor-based pagination is implemented in the mock (page, pageSize, hasNextPage) and in the UI; the mock data set is 20 items per workspace so both pages are exercisable.

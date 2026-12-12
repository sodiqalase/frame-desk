---
name: create-test-utils
description: Create or update shared test utilities — custom render, renderHook, and provider wrappers that mirror the real app's provider tree. Use whenever the user wants to set up testing, add a test wrapper, needs an Apollo MockedProvider, needs router context in tests, or hits a "missing provider" error. Also use when updating the wrapper as new providers (RoleProvider, ThemeProvider) are added.
---

# Create Test Utils

Build one place that renders components and hooks exactly the way the app does, with **fresh, isolated state per test**. Never share Apollo cache, router history or role state between tests.

**All shared test infrastructure lives in `src/test-utils/`.** Do not scatter test helpers across feature folders or create a second set of utilities.

---

## 1. Inspect before writing

Read every file before changing anything:

- `package.json` — confirm versions of `@apollo/client`, `react-router`, `@testing-library/react`, `@testing-library/user-event`
- `src/app/providers/app-providers.tsx` — every global provider, in order
- `src/test-utils/render.tsx` — what already exists; extend it, don't replace it
- `vitest.setup.ts` (project root) — which browser API stubs are already set up; don't duplicate
- `vitest.config.ts` — confirm `@/` alias is wired into `resolve.alias`
- Every `createContext` in the codebase — which ones components require at render time

**If `src/test-utils/` doesn't exist yet**, create the whole folder. If `src/tests/render.tsx` exists as a legacy file, migrate its contents to `src/test-utils/render.tsx` and leave `src/tests/render.tsx` as a re-export bridge until all imports are updated:

```ts
// src/tests/render.tsx — temporary bridge; delete once all tests use @/test-utils/render
export * from '@/test-utils/render';
```

Then list each provider with how tests will handle it:

| Provider | Test strategy | Reason |
|---|---|---|
| `ApolloProvider` | **Test version** — `MockedProvider` with per-test `mocks` array | Isolates each test's data; prevents cache bleed between tests |
| `RouterProvider` | **Test version** — `createMemoryRouter` with one route per test | Gives `useParams`, `useNavigate`, `Link` real context without a browser URL |
| `RoleProvider` | **Controllable** — accept a `role` option; default to `role.Owner` | Tests that assert permission-driven UI pass the role they need |

Add entries only for providers the project actually uses. Ask before installing new packages.

---

## 2. File layout

```
src/test-utils/
├── render.tsx          # renderWithProviders, renderHookWithProviders — the single import for all tests
├── providers.tsx       # TestProviders component — all provider wiring lives here
├── types.ts            # RenderWithProvidersOptions, RenderHookWithProvidersOptions
└── factories/          # prototype-based data factories — one file per entity (see testing.mdc)
    └── content-item.ts # added in T2
```

`vitest.setup.ts` at the project root is the global setup (jest-dom, browser stubs). Do not create a second setup file inside `src/test-utils/`.

Only test files (`*.test.{ts,tsx}`) and other `src/test-utils/` files may import from this folder. Application code never imports from `src/test-utils/`.

After creating `src/test-utils/`, update:
- `testing.mdc` — change the custom render import path from `@/tests/render` to `@/test-utils/render`
- `architecture.mdc` — update the `tests/` tree to show `test-utils/`

---

## 3. Stack-specific wiring

### Apollo Client v4

`ApolloProvider` and `MockedProvider` are in `@apollo/client/react`, not the root `@apollo/client`.

```ts
import { MockedProvider } from '@apollo/client/react';
import type { MockedResponse } from '@apollo/client/react';
```

Always pass `addTypename={false}` to `MockedProvider` — it prevents `__typename` mismatches that cause "No more mocked responses" errors when the query document doesn't request `__typename`.

Each `TestProviders` call creates a fresh router and fresh `MockedProvider` instance. This is intentional — it prevents cache state and history from leaking between tests.

### React Router v7

Since this project's routes use **loaders** (the root `/` loader redirects), `MemoryRouter` from react-router is not sufficient — it doesn't support loaders. Use `createMemoryRouter` for all routing contexts in tests.

**Component isolation** (most tests) — mount the component at a specific path with a single-route memory router:

```ts
createMemoryRouter(
  [{ path: routePath, element: <>{children}</> }],
  { initialEntries: [initialPath] },
)
```

**Route integration** (full route tree with redirects/loaders) — import `routes` from the production router and test via `RouterProvider`. This pattern is already established in `src/app/routes/__tests__/router.test.tsx`; don't move it into `renderWithProviders`.

### RoleProvider (T3+)

Once `src/app/providers/role-provider.tsx` exists, add it to `TestProviders`:

```tsx
<RoleProvider defaultRole={role}>
  {children}
</RoleProvider>
```

Add a `role` option to `RenderWithProvidersOptions` with a default of `role.Owner`. Tests that need restricted UI pass `role: role.Viewer`. The role option is commented out in the template below so the placeholder is clear when T3 lands.

---

## 4. Files

### `src/test-utils/types.ts`

```ts
import type { RenderOptions, RenderHookOptions } from '@testing-library/react';
import type { MockedResponse } from '@apollo/client/react';

export interface RenderWithProvidersOptions
  extends Omit<RenderOptions, 'wrapper'> {
  /** GraphQL mocks passed to MockedProvider. Default: []. */
  mocks?: MockedResponse[];
  /** Initial URL for the memory router. Default: '/'. */
  initialPath?: string;
  /**
   * Route path pattern that matches initialPath.
   * e.g. '/workspaces/:workspaceId/content'
   * Default: '*' (matches any path — fine for components that don't read params).
   */
  routePath?: string;
  // role?: Role  ← add in T3 once RoleProvider exists
}

export interface RenderHookWithProvidersOptions<Props>
  extends Omit<RenderHookOptions<Props>, 'wrapper'> {
  mocks?: MockedResponse[];
  initialPath?: string;
  routePath?: string;
  // role?: Role  ← add in T3
}
```

### `src/test-utils/providers.tsx`

```tsx
/* eslint-disable react-refresh/only-export-components */
// Test utility — not a production component. Fast Refresh does not apply.
import type { ReactNode } from 'react';
import { MockedProvider } from '@apollo/client/react';
import type { MockedResponse } from '@apollo/client/react';
import { createMemoryRouter, RouterProvider } from 'react-router';

// RoleProvider imported here once T3 is complete:
// import { RoleProvider } from '@/app/providers/role-provider';

interface TestProvidersProps {
  children: ReactNode;
  mocks?: MockedResponse[];
  initialPath?: string;
  routePath?: string;
  // role?: Role  ← add in T3
}

export const TestProviders = ({
  children,
  mocks = [],
  initialPath = '/',
  routePath = '*',
}: TestProvidersProps) => {
  // createMemoryRouter receives children as the route element so that
  // useParams, useNavigate and Link all receive a real router context.
  // A new router instance is created per render — this is intentional.
  const router = createMemoryRouter(
    [{ path: routePath, element: <>{children}</> }],
    { initialEntries: [initialPath] },
  );

  return (
    <MockedProvider mocks={mocks} addTypename={false}>
      {/* T3: wrap in <RoleProvider defaultRole={role}> here */}
      <RouterProvider router={router} />
    </MockedProvider>
  );
};
```

### `src/test-utils/render.tsx`

```tsx
/* eslint-disable react-refresh/only-export-components */
// Test utility — not a production component. Fast Refresh does not apply.
import type { ReactElement } from 'react';
import { render, renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TestProviders } from './providers';
import type {
  RenderHookWithProvidersOptions,
  RenderWithProvidersOptions,
} from './types';

// ─── renderWithProviders ──────────────────────────────────────────────────────
// Drop-in for RTL's render. Returns a pre-configured `user` (userEvent.setup())
// alongside everything render() returns. Use this in every component test.
//
// Example:
//   const { user } = renderWithProviders(<ContentList />, {
//     mocks: [workspaceContentMock],
//     initialPath: '/workspaces/workspace-alpha/content',
//     routePath: '/workspaces/:workspaceId/content',
//   });

export const renderWithProviders = (
  ui: ReactElement,
  {
    mocks = [],
    initialPath = '/',
    routePath = '*',
    ...renderOptions
  }: RenderWithProvidersOptions = {},
) => {
  const user = userEvent.setup();

  const result = render(ui, {
    wrapper: ({ children }) => (
      <TestProviders mocks={mocks} initialPath={initialPath} routePath={routePath}>
        {children}
      </TestProviders>
    ),
    ...renderOptions,
  });

  return { user, ...result };
};

// ─── renderHookWithProviders ──────────────────────────────────────────────────
// Use for hooks that call useQuery, useMutation, useParams or useNavigate.
//
// Example:
//   const { result } = renderHookWithProviders(
//     () => useWorkspaceContentApi('workspace-alpha'),
//     { mocks: [workspaceContentMock] },
//   );

export const renderHookWithProviders = <Result, Props>(
  hook: (props: Props) => Result,
  {
    mocks = [],
    initialPath = '/',
    routePath = '*',
    ...hookOptions
  }: RenderHookWithProvidersOptions<Props> = {} as RenderHookWithProvidersOptions<Props>,
) =>
  renderHook(hook, {
    wrapper: ({ children }) => (
      <TestProviders mocks={mocks} initialPath={initialPath} routePath={routePath}>
        {children}
      </TestProviders>
    ),
    ...hookOptions,
  });

// ─── Re-exports ───────────────────────────────────────────────────────────────
// All tests import from @/test-utils/render — never directly from RTL.

export {
  screen,
  fireEvent,
  waitFor,
  waitForElementToBeRemoved,
  within,
  act,
} from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
```

---

## 5. Usage patterns

### Component with an Apollo query

```tsx
import { renderWithProviders, screen } from '@/test-utils/render';
import { createContentItem } from '@/test-utils/factories/content-item';
import type { MockedResponse } from '@apollo/client/react';

const item = createContentItem({ workspaceId: 'workspace-alpha' });

const workspaceContentMock: MockedResponse = {
  request: {
    query: GET_WORKSPACE_CONTENT,
    variables: { workspaceId: 'workspace-alpha' },
  },
  result: {
    data: {
      workspaceContent: { items: [item], totalCount: 1, hasNextPage: false },
    },
  },
};

it('renders content items', async () => {
  renderWithProviders(<ContentList />, {
    mocks: [workspaceContentMock],
    initialPath: '/workspaces/workspace-alpha/content',
    routePath: '/workspaces/:workspaceId/content',
  });

  expect(await screen.findByText(item.title)).toBeInTheDocument();
});
```

### Component with user interaction

```tsx
it('saves edited metadata', async () => {
  const { user } = renderWithProviders(<ContentMetadataForm />, {
    mocks: [updateMetadataMock],
  });

  await user.clear(screen.getByLabelText(/title/i));
  await user.type(screen.getByLabelText(/title/i), 'New title');
  await user.click(screen.getByRole('button', { name: /save/i }));

  expect(await screen.findByRole('status')).toHaveTextContent(/saved/i);
});
```

### Hook that reads route params

```tsx
import { renderHookWithProviders } from '@/test-utils/render';

it('fetches content for the workspace in the URL', async () => {
  const { result } = renderHookWithProviders(
    () => useWorkspaceContentApi(),   // hook reads workspaceId from useParams()
    {
      mocks: [workspaceContentMock],
      initialPath: '/workspaces/workspace-alpha/content',
      routePath: '/workspaces/:workspaceId/content',
    },
  );

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.items).toHaveLength(12);
});
```

### Failure scenario — Scenario C (publish timeout)

```tsx
it('shows the UNCERTAIN banner after publish timeout', async () => {
  vi.useFakeTimers();

  const timeoutMock: MockedResponse = {
    request: { query: PUBLISH_CONTENT, variables: { workspaceId: 'workspace-alpha', contentId: 'alpha-item-1' } },
    result: () => new Promise(() => {}), // never resolves
  };

  const { user } = renderWithProviders(<ContentDetail />, {
    mocks: [contentDetailMock, timeoutMock],
    initialPath: '/workspaces/workspace-alpha/content/alpha-item-1',
    routePath: '/workspaces/:workspaceId/content/:contentId',
  });

  await user.click(await screen.findByRole('button', { name: /publish/i }));
  vi.advanceTimersByTime(8_000);

  expect(await screen.findByRole('status')).toHaveTextContent(/status unknown/i);
  vi.useRealTimers();
});
```

### Route integration (keep this pattern in `router.test.tsx`, not in renderWithProviders)

```tsx
import { routes } from '@/app/routes/router';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { render, screen } from '@testing-library/react';

it('redirects from / to workspace-alpha content list', async () => {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] });
  render(<RouterProvider router={router} />);
  expect(await screen.findByRole('heading', { name: /content list/i })).toBeInTheDocument();
});
```

---

## 6. Prototype factories

One file per entity in `src/test-utils/factories/`. Follow the prototype pattern from `testing.mdc`:

```ts
// src/test-utils/factories/content-item.ts
import type { ContentItem } from '@/modules/content/shared/types';
import { contentType, publicationStatus, processingStatus, visibility } from '@/modules/content/shared/constants';

const contentItemPrototype: ContentItem = {
  id: 'alpha-item-1',
  workspaceId: 'workspace-alpha',
  title: 'Sample Content Item',
  thumbnailUrl: null,
  contentType: contentType.Video,
  publicationStatus: publicationStatus.Draft,
  visibility: visibility.Private,
  processingStatus: processingStatus.Ready,
  lastUpdatedAt: '2026-01-15T10:00:00Z',
};

export const createContentItem = (
  overrides: Partial<ContentItem> = {},
): ContentItem => ({ ...contentItemPrototype, ...overrides });
```

Override only what a specific test cares about:

```ts
const processingItem = createContentItem({ processingStatus: processingStatus.Processing });
const publishedItem  = createContentItem({ publicationStatus: publicationStatus.Published });
const betaItem       = createContentItem({ id: 'beta-item-1', workspaceId: 'workspace-beta' });
```

---

## 7. Verify before handing over

Write three tests in `src/test-utils/__tests__/render.test.tsx`:

| Test | What it proves |
|---|---|
| A component that calls `useQuery` renders data from `MockedProvider` | Apollo wiring works |
| A component that calls `useParams` sees the correct `:workspaceId` | Router wiring works |
| Two consecutive renders don't share Apollo cache | Per-test isolation holds |

Run `pnpm typecheck && pnpm lint && pnpm test` — all must pass.

---

## 8. Report

State:
- Files created or modified
- Each provider covered and its test strategy (real / test version / controllable)
- One concrete usage example with output
- What is deferred (e.g. `role` option until T3 `RoleProvider` exists) and the exact change needed

/* eslint-disable react-refresh/only-export-components */
// Router config file — exports data (routes, router) alongside lazy page components.
// Fast Refresh does not apply here; the disable comment is intentional.
import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router';
import type { RouteObject } from 'react-router';
// PageLoader is the Suspense fallback — must be eagerly imported so it is
// available synchronously before any lazy chunk resolves.
import { PageLoader } from '@/design-system/components/page-loader/page-loader';
import { paths } from './paths';

// ── Lazy route-level components ───────────────────────────────────────────────
// Every component rendered as a route element (layouts, pages, error boundaries)
// is lazy-loaded so each chunk is only fetched when first needed.

const AppErrorBoundary = lazy(() =>
  import('@/app/errors/app-error-boundary').then((m) => ({
    default: m.AppErrorBoundary,
  })),
);

const NotFound = lazy(() =>
  import('@/app/errors/not-found').then((m) => ({
    default: m.NotFound,
  })),
);

const RootLayout = lazy(() =>
  import('@/app/layouts/root-layout').then((m) => ({
    default: m.RootLayout,
  })),
);

const AppShell = lazy(() =>
  import('@/app/layouts/app-shell').then((m) => ({
    default: m.AppShell,
  })),
);

const WorkspaceBoot = lazy(() =>
  import('@/app/layouts/workspace-boot').then((m) => ({
    default: m.WorkspaceBoot,
  })),
);

// Content detail renders as a side drawer on the list page — it is not a
// separate route. The drawer reads ?contentId= from the URL search params.
// See: src/modules/content/content-list/content-list.tsx (T5)
const ContentList = lazy(() =>
  import('@/modules/content/content-list/content-list').then((m) => ({
    default: m.ContentList,
  })),
);

// Exported separately so tests can use createMemoryRouter(routes, { initialEntries: [...] })
// without spinning up a real browser router.
export const routes: RouteObject[] = [
  {
    element: (
      <Suspense fallback={<PageLoader />}>
        <RootLayout />
      </Suspense>
    ),
    errorElement: (
      <Suspense fallback={<PageLoader />}>
        <AppErrorBoundary />
      </Suspense>
    ),
    children: [
      {
        // Boot sequence — fetches workspaces + permissions, then navigates to
        // the first workspace. Renders AppShellSkeleton while loading.
        path: paths.root,
        element: (
          <Suspense fallback={<PageLoader />}>
            <WorkspaceBoot />
          </Suspense>
        ),
      },
      {
        element: (
          <Suspense fallback={<PageLoader />}>
            <AppShell />
          </Suspense>
        ),
        children: [
          {
            // The single content route handles both the list and the detail drawer.
            // ?contentId=<id> opens the drawer; removing the param closes it.
            path: '/workspaces/:workspaceId/content',
            element: (
              <Suspense fallback={<PageLoader />}>
                <ContentList />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: (
      <Suspense fallback={<PageLoader />}>
        <NotFound />
      </Suspense>
    ),
  },
];

export const router = createBrowserRouter(routes);

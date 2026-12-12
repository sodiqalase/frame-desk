/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router';
import type { RouteObject } from 'react-router';
import { PageLoader } from '@/design-system/components/page-loader/page-loader';
import { RootLayout } from '@/app/layouts/root-layout';
import { paths } from './paths';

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

const AppShell = lazy(() =>
  import('@/app/layouts/app-shell').then((m) => ({
    default: m.AppShell,
  })),
);

const WorkspaceSetup = lazy(() =>
  import('@/app/layouts/workspace-setup').then((m) => ({
    default: m.WorkspaceSetup,
  })),
);

const ContentList = lazy(() =>
  import('@/modules/content/content-list/content-list').then((m) => ({
    default: m.ContentList,
  })),
);

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: (
      <Suspense fallback={<PageLoader />}>
        <AppErrorBoundary />
      </Suspense>
    ),
    children: [
      {
        path: paths.root,
        element: (
          <Suspense fallback={<PageLoader />}>
            <WorkspaceSetup />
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

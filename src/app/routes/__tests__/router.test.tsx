import { createMemoryRouter, RouterProvider } from 'react-router';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { routes } from '../router';

// Uses createMemoryRouter so tests run without a real browser history API.
// Routes are shared with the production router — changes to route config
// are automatically reflected here.
//
// Content detail is a side drawer on the list page — there is no separate
// detail route. Drawer behaviour is tested in content-list/__tests__/ (T5).

describe('router', () => {
  it('redirects from / to the default workspace content list', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(<RouterProvider router={router} />);

    // Redirect fires immediately; ContentList (lazy) loads asynchronously.
    expect(
      await screen.findByRole('heading', { name: /content list/i }),
    ).toBeInTheDocument();
  });

  it('renders ContentList for /workspaces/:workspaceId/content', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/workspaces/workspace-alpha/content'],
    });
    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', { name: /content list/i }),
    ).toBeInTheDocument();
  });

  it('renders ContentList when ?contentId= search param is present', async () => {
    // The detail drawer is part of the list page — the route still matches
    // /workspaces/:workspaceId/content regardless of search params.
    const router = createMemoryRouter(routes, {
      initialEntries: ['/workspaces/workspace-alpha/content?contentId=alpha-item-1'],
    });
    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', { name: /content list/i }),
    ).toBeInTheDocument();
  });

  it('renders NotFound for an unmatched path', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/this/path/does/not/exist'],
    });
    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', { name: /page not found/i }),
    ).toBeInTheDocument();
  });
});

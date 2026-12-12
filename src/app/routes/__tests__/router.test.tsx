import { createMemoryRouter, RouterProvider } from 'react-router';
import { render, screen } from '@testing-library/react';
import { ApolloProvider } from '@apollo/client/react';
import { describe, expect, it } from 'vitest';

import { createTestClient } from '@/test-utils/render';
import { routes } from '../router';

const renderRouter = (initialEntries: string[]) => {
  const router = createMemoryRouter(routes, { initialEntries });
  return render(
    <ApolloProvider client={createTestClient()}>
      <RouterProvider router={router} />
    </ApolloProvider>,
  );
};

describe('router', () => {
  it('redirects from / to the default workspace content list', async () => {
    renderRouter(['/']);
    expect(
      await screen.findByRole('heading', { name: /^content$/i }, { timeout: 5000 }),
    ).toBeInTheDocument();
  });

  it('renders ContentList for /workspaces/:workspaceId/content', async () => {
    renderRouter(['/workspaces/workspace-alpha/content']);
    expect(
      await screen.findByRole('heading', { name: /^content$/i }, { timeout: 5000 }),
    ).toBeInTheDocument();
  });

  it('renders ContentList when ?contentId= search param is present', async () => {
    renderRouter(['/workspaces/workspace-alpha/content?contentId=alpha-item-1']);
    expect(
      await screen.findByRole('heading', { name: /^content$/i }, { timeout: 5000 }),
    ).toBeInTheDocument();
  });

  it('renders NotFound for an unmatched path', async () => {
    renderRouter(['/this/path/does/not/exist']);
    expect(
      await screen.findByRole('heading', { name: /page not found/i }),
    ).toBeInTheDocument();
  });
});

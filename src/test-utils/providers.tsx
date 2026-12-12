/* eslint-disable react-refresh/only-export-components */
import { useState } from 'react';
import { ApolloClient, InMemoryCache } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import type { ReactNode } from 'react';

import { mockLink } from '@/modules/content/shared/graphql-mocks';
import { WorkspaceProvider } from '@/app/providers/workspace/workspace-provider';
import { WORKSPACE_ALPHA_ID } from '@/shared/constants';

export const createTestClient = () =>
  new ApolloClient({
    link: mockLink,
    cache: new InMemoryCache({
      typePolicies: {
        ContentItem: { keyFields: ['id', 'workspaceId'] },
      },
    }),
  });

interface TestProvidersProps {
  children: ReactNode;
  initialPath?: string;
  routePath?: string;
  workspaceId?: string;
}

export const TestProviders = ({
  children,
  initialPath = '/',
  routePath = '*',
  workspaceId = WORKSPACE_ALPHA_ID,
}: TestProvidersProps) => {
  const [client] = useState(() => createTestClient());

  const [router] = useState(() =>
    createMemoryRouter(
      [
        {
          path: routePath,
          element: (
            <WorkspaceProvider workspaceId={workspaceId}>
              {children}
            </WorkspaceProvider>
          ),
        },
      ],
      { initialEntries: [initialPath] },
    ),
  );

  return (
    <ApolloProvider client={client}>
      <RouterProvider router={router} />
    </ApolloProvider>
  );
};

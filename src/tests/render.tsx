/* eslint-disable react-refresh/only-export-components */
// Test utility — exports a custom render that wraps every component with the
// same providers the real app uses. Import from @/tests/render, not RTL directly.
//
// Provider layers (outermost first):
//   Apollo MockedProvider  (T2)
//   RoleProvider           (T3)
//   MemoryRouter           (routing)

import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ApolloClient, InMemoryCache } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';

import { RoleProvider } from '@/app/providers/role-provider';
import { mockLink } from '@/modules/content/shared/graphql-mocks';
import { role, type Role } from '@/shared/constants';

// A fresh Apollo client per test — avoids cache bleed between tests.
const createTestClient = () =>
  new ApolloClient({
    link: mockLink,
    cache: new InMemoryCache({
      typePolicies: {
        ContentItem: { keyFields: ['id', 'workspaceId'] },
      },
    }),
  });

interface RenderWithProvidersOptions extends RenderOptions {
  initialRole?: Role;
  initialEntries?: string[];
}

const AllProviders = ({
  children,
  initialRole = role.Owner,
  initialEntries = ['/'],
}: {
  children: ReactNode;
  initialRole?: Role;
  initialEntries?: string[];
}) => (
  <ApolloProvider client={createTestClient()}>
    <RoleProvider initialRole={initialRole}>
      <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
    </RoleProvider>
  </ApolloProvider>
);

const customRender = (
  ui: ReactElement,
  { initialRole, initialEntries, ...options }: RenderWithProvidersOptions = {},
) =>
  render(ui, {
    wrapper: ({ children }) => (
      <AllProviders initialRole={initialRole} initialEntries={initialEntries}>
        {children}
      </AllProviders>
    ),
    ...options,
  });

// Re-export everything so tests import from @/tests/render, not RTL directly.
export { customRender as render };
export {
  screen,
  fireEvent,
  waitFor,
  waitForElementToBeRemoved,
  within,
  act,
} from '@testing-library/react';
export { userEvent } from '@testing-library/user-event';

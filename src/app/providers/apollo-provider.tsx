import type { ReactNode } from 'react';
import { ApolloProvider as BaseApolloProvider } from '@apollo/client/react';

import { mockLink } from '@/modules/content/shared/graphql-mocks';
import { createApolloClient } from '@/shared/lib/apollo-client';

// app/ can import from both modules/ and shared/ — this is the correct place
// to wire the terminating link into the Apollo client.
const apolloClient = createApolloClient(mockLink);

interface ApolloProviderProps {
  children: ReactNode;
}

export const ApolloProvider = ({ children }: ApolloProviderProps) => (
  <BaseApolloProvider client={apolloClient}>{children}</BaseApolloProvider>
);

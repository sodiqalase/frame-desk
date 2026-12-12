import { ApolloClient, InMemoryCache } from '@apollo/client';
import type { ApolloLink } from '@apollo/client';

/**
 * Factory — accepts a terminating link so the shared layer never reaches into
 * modules/. In development the caller passes mockLink; in production it passes
 * an HttpLink. The app wires this in apollo-provider.tsx.
 */
export const createApolloClient = (terminatingLink: ApolloLink) =>
  new ApolloClient({
    link: terminatingLink,
    cache: new InMemoryCache({
      typePolicies: {
        ContentItem: {
          // Isolates cache entries per workspace to prevent cross-workspace
          // data leaks (R25 / Scenario A).
          keyFields: ['id', 'workspaceId'],
        },
      },
    }),
  });

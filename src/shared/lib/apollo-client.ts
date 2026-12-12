import { ApolloClient, InMemoryCache } from '@apollo/client';
import type { ApolloLink } from '@apollo/client';

export const createApolloClient = (terminatingLink: ApolloLink) =>
  new ApolloClient({
    link: terminatingLink,
    cache: new InMemoryCache({
      typePolicies: {
        ContentItem: {
          keyFields: ['id', 'workspaceId'],
        },
      },
    }),
  });

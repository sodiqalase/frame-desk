import type { ReactNode } from 'react';
import { ApolloProvider } from './apollo-provider';

interface AppProvidersProps {
  children: ReactNode;
}

export const AppProviders = ({ children }: AppProvidersProps) => (
  <ApolloProvider>{children}</ApolloProvider>
);

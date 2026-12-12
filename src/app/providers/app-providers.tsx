import type { ReactNode } from 'react';
import { ApolloProvider } from './apollo-provider';

// Composes all global providers in one place. Add new providers here —
// never scatter them across app.tsx or main.tsx.
// Order: outermost first → Apollo → …
//
// Note: role and workspace-permissions state are owned by WorkspaceProvider
// (src/app/providers/workspace-provider.tsx) which renders inside AppShell.
// It sits inside the router so it can use useParams() and useNavigate().

interface AppProvidersProps {
  children: ReactNode;
}

export const AppProviders = ({ children }: AppProvidersProps) => (
  <ApolloProvider>{children}</ApolloProvider>
);

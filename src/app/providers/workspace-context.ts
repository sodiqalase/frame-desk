// WorkspaceContext — unified context for the active workspace.
// Provides workspaceId, server-validated permissions, role, and workspace-switch logic.
//
// Provided by WorkspaceProvider (app/providers/workspace-provider.tsx) which is
// rendered inside AppShell. Never null for any component that lives inside AppShell.

import { createContext, useContext } from 'react';

import type { WorkspaceContextValue } from './types';

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export const useWorkspace = (): WorkspaceContextValue => {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside AppShell');
  }
  return ctx;
};

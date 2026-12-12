import { createContext, useContext } from 'react';

import type { WorkspaceContextValue } from '@/app/providers/workspace/types';

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export const useWorkspace = (): WorkspaceContextValue => {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside AppShell');
  }
  return ctx;
};

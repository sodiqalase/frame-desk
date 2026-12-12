// useWorkspaceContext — typed accessor for the WorkspaceOutletContext injected
// by AppShell via <Outlet context={…}>.
//
// Modules import this hook instead of raw useOutletContext<WorkspaceOutletContext>()
// so the type is enforced in one place and modules never have to import from app/.

import { useOutletContext } from 'react-router';

import type { WorkspaceOutletContext } from '@/shared/types';

export const useWorkspaceContext = (): WorkspaceOutletContext =>
  useOutletContext<WorkspaceOutletContext>();

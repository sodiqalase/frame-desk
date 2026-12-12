// WorkspaceProvider — single owner of workspace × role × permissions state.
//
// Design principles:
//   • `workspaceId` is received as a prop. The parent (AppShell) keys this
//     provider by workspaceId so that workspace changes trigger a clean remount
//     rather than a render-time derived-state reset.
//
//   • Permissions are fetched from Apollo Client (GetWorkspacePermissions query).
//     The mock backend resolves permissions using the current session role via
//     derivePermissions() — the application never derives them itself.
//
//   • `switchRole` is the single atomic action for role changes: it updates the
//     mock session, React state, and Apollo cache in one shot so they cannot drift.
//
//   • `previousData` prevents loading flickers on role switch — consumers see
//     stale-but-valid permissions until the refetch resolves.

import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@apollo/client/react';

import { setMockRole } from '@/modules/content/shared/graphql-mocks';
import { role, WORKSPACE_ALPHA_ID, WORKSPACE_BETA_ID } from '@/shared/constants';
import type { Role } from '@/shared/constants';
import type { Permissions } from '@/shared/types';
import { paths } from '@/app/routes/paths';
import { GET_WORKSPACE_PERMISSIONS } from '@/app/api/workspace-permissions-document';

import { WorkspaceContext } from './workspace-context';

// ─── Per-workspace default roles ─────────────────────────────────────────────
// Alpha → Owner (full capabilities)
// Beta  → Editor (view + edit, no publish/unpublish)
// Any unknown workspace falls back to Owner.

const workspaceDefaultRoles: Record<string, Role> = {
  [WORKSPACE_ALPHA_ID]: role.Owner,
  [WORKSPACE_BETA_ID]:  role.Editor,
};

const getDefaultRole = (workspaceId: string): Role =>
  workspaceDefaultRoles[workspaceId] ?? role.Owner;

// ─── WorkspaceProvider ────────────────────────────────────────────────────────

interface WorkspaceProviderProps {
  workspaceId: string;
  children: ReactNode;
}

export const WorkspaceProvider = ({ workspaceId, children }: WorkspaceProviderProps) => {
  const navigate = useNavigate();

  // ── Role state ───────────────────────────────────────────────────────────────
  // Initialised to the workspace's default role.
  // No useEffect reset needed — the parent keys this provider by workspaceId,
  // so a fresh mount (with the new default role) happens automatically.
  const [currentRole, setCurrentRole] = useState<Role>(() => {
    const defaultRole = getDefaultRole(workspaceId);
    // Sync the mock session on initialisation so the first permissions query
    // already returns data for the correct role.
    setMockRole(defaultRole);
    return defaultRole;
  });

  // ── Permissions (Apollo) ────────────────────────────────────────────────────
  // Task Three requires a GetWorkspacePermissions query. The mock backend uses
  // derivePermissions() to build the response — the app never derives them here.
  // Hold the full result so we can access `error` via member access rather than
  // destructuring — the lint rule no-unsafe-assignment fires on destructuring a
  // value typed as Error | undefined because ApolloError extends Error.
  const queryResult = useQuery(GET_WORKSPACE_PERMISSIONS, {
    variables: { workspaceId },
    // cache-and-network: serve cached permissions immediately on re-visit,
    // then re-validate in the background. Prevents loading flicker on
    // back-navigation to a previously visited workspace.
    fetchPolicy: 'cache-and-network',
  });
  const { data, previousData, loading, refetch: apolloRefetch } = queryResult;

  // Use previousData to keep last-known permissions visible during a refetch
  // (role switch, explicit refetchPermissions). Prevents a loading flash.
  const permissions: Permissions | null =
    data?.workspacePermissions
    ?? previousData?.workspacePermissions
    ?? null;

  // Only show loading/error when there is truly nothing to show.
  const permissionsLoading = loading && !permissions;
  const permissionsError = queryResult.error !== undefined && !permissions;

  // ── Switching state ──────────────────────────────────────────────────────────
  const [isSwitching, setIsSwitching] = useState(false);

  // ── switchRole ───────────────────────────────────────────────────────────────
  // Single atomic action — mock session, React state and Apollo cache updated
  // together so they cannot drift apart.
  const switchRole = async (newRole: Role): Promise<void> => {
    setMockRole(newRole);       // 1. update mock backend session
    setCurrentRole(newRole);    // 2. update React state
    await apolloRefetch();      // 3. refetch permissions from (now-updated) mock
  };

  // ── switchWorkspace ──────────────────────────────────────────────────────────
  // Navigation concerns are kept separate from provider initialisation.
  // isSwitching shows a spinner on the switcher until the parent keys a new
  // WorkspaceProvider (clean remount = isSwitching resets to false automatically).
  //
  // A short artificial delay before navigate() lets the in-trigger spinner be
  // visible before the new workspace mounts — matching the perceived latency of
  // the query delays in graphql-mocks.ts.
  const SWITCH_DELAY_MS = 500;

  const switchWorkspace = (targetId: string): void => {
    if (isSwitching || targetId === workspaceId) return;
    setIsSwitching(true);
    setTimeout(() => {
      void navigate(paths.content.list(targetId));
    }, SWITCH_DELAY_MS);
  };

  // ── refetchPermissions ───────────────────────────────────────────────────────
  // Called by ContentDetail after a FORBIDDEN response to sync the Apollo cache
  // with the actual server state so the UI reflects real capabilities.
  const refetchPermissions = (): void => {
    void apolloRefetch();
  };

  return (
    <WorkspaceContext.Provider
      value={{
        workspaceId,
        permissions,
        permissionsLoading,
        permissionsError,
        role: currentRole,
        switchRole,
        switchWorkspace,
        isSwitching,
        refetchPermissions,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

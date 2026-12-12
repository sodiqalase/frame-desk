// GraphQL mock layer (T2).
//
// Design: a custom terminating ApolloLink (not MockLink) with a mutable
// scenario flag registry. MockLink is a one-shot response queue; it cannot
// support scenario flags that change at runtime without re-instantiation.
//
// Operation names exported here are the canonical strings feature hooks
// must use in their gql documents (T5+). A mismatch silently falls through
// to the default branch which logs a warning.

import { ApolloLink, Observable } from '@apollo/client';

import { errorCode, processingStatus, publicationStatus } from './constants';
import type { ContentConnection, ContentItem } from './types';
import { permission, role, rolePermissions, WORKSPACE_ALPHA_ID, WORKSPACE_BETA_ID } from '@/shared/constants';
import type { Permission, Role } from '@/shared/constants';
import {
  alphaItems,
  betaItems,
  buildPermissions,
  buildSuccessResult,
  contentNotReadyResult,
  forbiddenResult,
  permissionDeniedResult,
  workspaces,
} from './mock-data';

// ─── Mutable runtime store ────────────────────────────────────────────────────
// Queries read from this store; mutations write to it.
// Seed arrays in mock-data.ts stay immutable — the store holds shallow copies
// that are updated when publish / unpublish / updateMetadata succeed.
// Call resetMockStore() in test teardown to restore the initial state.

const mockStore = new Map<string, ContentItem[]>([
  [WORKSPACE_ALPHA_ID, alphaItems.map((i) => ({ ...i }))],
  [WORKSPACE_BETA_ID,  betaItems.map((i) => ({ ...i }))],
]);

const getStoreItems = (workspaceId: string): ContentItem[] =>
  mockStore.get(workspaceId) ?? [];

const findStoreItem = (workspaceId: string, contentId: string): ContentItem | null =>
  getStoreItems(workspaceId).find((item) => item.id === contentId) ?? null;

/** Replaces the matching item in the store in-place. No-op if ID not found. */
const upsertStoreItem = (updated: ContentItem): void => {
  const items = getStoreItems(updated.workspaceId);
  const index = items.findIndex((item) => item.id === updated.id);
  if (index !== -1) items[index] = updated;
};

/** Resets the store to a fresh copy of the seed data — use in test teardown. */
export const resetMockStore = (): void => {
  mockStore.set(WORKSPACE_ALPHA_ID, alphaItems.map((i) => ({ ...i })));
  mockStore.set(WORKSPACE_BETA_ID,  betaItems.map((i) => ({ ...i })));
};

// ─── Scenario flag registry ───────────────────────────────────────────────────

export const scenarioFlag = {
  /** Delays workspace-alpha content query by 3 000 ms (Scenario A). */
  WorkspaceAlphaDelay: 'workspace-alpha-delay',
  /** publishContent never resolves — simulates a network timeout (Scenario C). */
  PublishTimeout: 'publish-timeout',
  /** publishContent returns PERMISSION_DENIED. */
  PublishPermissionDenied: 'publish-permission-denied',
  /** publishContent returns CONTENT_NOT_READY. */
  PublishNotReady: 'publish-not-ready',
  /** unpublishContent returns PERMISSION_DENIED. */
  UnpublishPermissionDenied: 'unpublish-permission-denied',
  /** updateContentMetadata returns PERMISSION_DENIED. */
  PermissionRevoked: 'permission-revoked',
  /**
   * Scenario E — stale-cache authorization mismatch.
   *
   * While this flag is active:
   *   • workspacePermissions query returns Viewer-only capabilities (no PUBLISH).
   *   • publishContent mutation returns FORBIDDEN.
   *
   * Workflow to demonstrate: enable the flag, then click Publish on any item.
   * The UI shows the button (Apollo cache still holds the previous full permissions)
   * but the server rejects the action. The frontend must then refetch permissions
   * so the UI reflects the actual server state.
   */
  ActionForbidden: 'action-forbidden',
} as const;

export type ScenarioFlag = (typeof scenarioFlag)[keyof typeof scenarioFlag];

const activeFlags = new Set<ScenarioFlag>();

export const setScenarioFlag = (flag: ScenarioFlag): void => {
  activeFlags.add(flag);
};

export const clearScenarioFlag = (flag: ScenarioFlag): void => {
  activeFlags.delete(flag);
};

export const hasScenarioFlag = (flag: ScenarioFlag): boolean => activeFlags.has(flag);

export const clearAllFlags = (): void => {
  activeFlags.clear();
  // Reset the runtime store so cleared scenarios start from clean seed data.
  resetMockStore();
};

// ─── Mock role registry ───────────────────────────────────────────────────────
// Defaults to Owner. T3 (RoleProvider) calls setMockRole on role change so
// workspacePermissions returns fresh data for the new role.

let mockRole: Role = role.Owner;

export const setMockRole = (newRole: Role): void => {
  mockRole = newRole;
};

export const getMockRole = (): Role => mockRole;

// ─── Operation name constants ─────────────────────────────────────────────────
// Feature hooks (T5+) must use these exact strings as their gql operation names.

export const operationName = {
  GetWorkspaces: 'GetWorkspaces',
  GetWorkspacePermissions: 'GetWorkspacePermissions',
  GetWorkspaceContent: 'GetWorkspaceContent',
  GetContentDetail: 'GetContentDetail',
  UpdateContentMetadata: 'UpdateContentMetadata',
  PublishContent: 'PublishContent',
  UnpublishContent: 'UnpublishContent',
} as const;

// ─── Authorization helper ─────────────────────────────────────────────────────
// The mock backend enforces permissions on every mutation using the current
// session role. UI-level hiding is never treated as authorisation.

const sessionHasPermission = (perm: Permission): boolean =>
  rolePermissions[mockRole].includes(perm);

// ─── Operation handlers ───────────────────────────────────────────────────────

const handleGetWorkspaces = () => ({
  data: { workspaces },
});

const handleGetWorkspacePermissions = (variables: Record<string, unknown>) => {
  const workspaceId = typeof variables['workspaceId'] === 'string'
    ? variables['workspaceId']
    : WORKSPACE_ALPHA_ID;

  // Scenario E: return Viewer-only capabilities while the flag is active.
  // The frontend cache may still hold full permissions — that intentional gap
  // demonstrates that UI visibility is not a substitute for server authorisation.
  if (hasScenarioFlag(scenarioFlag.ActionForbidden)) {
    return {
      data: { workspacePermissions: buildPermissions(workspaceId, role.Viewer) },
    };
  }

  return {
    data: { workspacePermissions: buildPermissions(workspaceId, mockRole) },
  };
};

const applyContentFilters = (
  items: ContentItem[],
  variables: Record<string, unknown>,
): ContentItem[] => {
  let result = items;

  const search = typeof variables['search'] === 'string' ? variables['search'] : null;
  const filterContentType = typeof variables['contentType'] === 'string'
    ? variables['contentType']
    : null;
  const filterStatus = typeof variables['publicationStatus'] === 'string'
    ? variables['publicationStatus']
    : null;
  const filterVisibility = typeof variables['visibility'] === 'string'
    ? variables['visibility']
    : null;

  if (search) {
    const lower = search.toLowerCase();
    result = result.filter((item) => item.title.toLowerCase().includes(lower));
  }
  if (filterContentType) {
    result = result.filter((item) => item.contentType === filterContentType);
  }
  if (filterStatus) {
    result = result.filter((item) => item.publicationStatus === filterStatus);
  }
  if (filterVisibility) {
    result = result.filter((item) => item.visibility === filterVisibility);
  }

  return result;
};

const handleGetWorkspaceContent = (variables: Record<string, unknown>) => {
  const workspaceId = typeof variables['workspaceId'] === 'string'
    ? variables['workspaceId']
    : '';

  const sourceItems = getStoreItems(workspaceId);

  const filtered = applyContentFilters(sourceItems, variables);

  // Offset-based pagination: page (1-indexed) + pageSize.
  const pageSize   = typeof variables['pageSize'] === 'number' ? variables['pageSize'] : 10;
  const page       = typeof variables['page']     === 'number' ? variables['page']     : 1;
  const startIndex = (page - 1) * pageSize;
  const pageItems  = filtered.slice(startIndex, startIndex + pageSize);

  const connection: ContentConnection = {
    items:        pageItems,
    totalCount:   filtered.length,
    hasNextPage:  startIndex + pageItems.length < filtered.length,
    endCursor:    pageItems.length > 0 ? String(startIndex + pageItems.length - 1) : null,
  };

  return { data: { workspaceContent: connection } };
};

const handleGetContentDetail = (variables: Record<string, unknown>) => {
  const workspaceId = typeof variables['workspaceId'] === 'string'
    ? variables['workspaceId']
    : '';
  const contentId = typeof variables['contentId'] === 'string'
    ? variables['contentId']
    : '';

  const item = findStoreItem(workspaceId, contentId);

  if (!item) {
    return {
      errors: [
        {
          message: 'Content item not found.',
          extensions: { code: errorCode.NotFound },
        },
      ],
      data: { contentDetail: null },
    };
  }

  return { data: { contentDetail: item } };
};

const handleUpdateContentMetadata = (variables: Record<string, unknown>) => {
  if (hasScenarioFlag(scenarioFlag.PermissionRevoked)) {
    return { data: { updateContentMetadata: permissionDeniedResult } };
  }
  // Backend authorization check — independent of UI visibility.
  if (!sessionHasPermission(permission.EditMetadata)) {
    return { data: { updateContentMetadata: forbiddenResult } };
  }

  const workspaceId = typeof variables['workspaceId'] === 'string'
    ? variables['workspaceId']
    : '';
  const contentId = typeof variables['contentId'] === 'string'
    ? variables['contentId']
    : '';

  const existing = findStoreItem(workspaceId, contentId);
  if (!existing) {
    return {
      data: {
        updateContentMetadata: {
          success: false,
          content: null,
          errorCode: errorCode.NotFound,
          errorMessage: 'Content item not found.',
        },
      },
    };
  }

  const updated: ContentItem = {
    ...existing,
    title: typeof variables['title'] === 'string' ? variables['title'] : existing.title,
    contentType:
      typeof variables['contentType'] === 'string'
        ? (variables['contentType'] as ContentItem['contentType'])
        : existing.contentType,
    visibility:
      typeof variables['visibility'] === 'string'
        ? (variables['visibility'] as ContentItem['visibility'])
        : existing.visibility,
    lastUpdatedAt: new Date().toISOString(),
  };

  upsertStoreItem(updated);
  return { data: { updateContentMetadata: buildSuccessResult(updated) } };
};

const handlePublishContent = (variables: Record<string, unknown>) => {
  // Scenario-flag checks run before the generic authorization check so each
  // flag produces a distinct, testable response code.
  if (hasScenarioFlag(scenarioFlag.PublishPermissionDenied)) {
    return { data: { publishContent: permissionDeniedResult } };
  }
  if (hasScenarioFlag(scenarioFlag.ActionForbidden)) {
    return { data: { publishContent: forbiddenResult } };
  }
  if (hasScenarioFlag(scenarioFlag.PublishNotReady)) {
    return { data: { publishContent: contentNotReadyResult } };
  }
  // Backend authorization check — independent of UI visibility.
  if (!sessionHasPermission(permission.Publish)) {
    return { data: { publishContent: forbiddenResult } };
  }

  const workspaceId = typeof variables['workspaceId'] === 'string'
    ? variables['workspaceId']
    : '';
  const contentId = typeof variables['contentId'] === 'string'
    ? variables['contentId']
    : '';

  const existing = findStoreItem(workspaceId, contentId);
  if (!existing) {
    return {
      data: {
        publishContent: {
          success: false,
          content: null,
          errorCode: errorCode.NotFound,
          errorMessage: 'Content item not found.',
        },
      },
    };
  }

  const published: ContentItem = {
    ...existing,
    publicationStatus: publicationStatus.Published,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: new Date().toISOString(),
  };

  upsertStoreItem(published);
  return { data: { publishContent: buildSuccessResult(published) } };
};

const handleUnpublishContent = (variables: Record<string, unknown>) => {
  if (hasScenarioFlag(scenarioFlag.UnpublishPermissionDenied)) {
    return { data: { unpublishContent: permissionDeniedResult } };
  }
  // Backend authorization check — independent of UI visibility.
  if (!sessionHasPermission(permission.Unpublish)) {
    return { data: { unpublishContent: forbiddenResult } };
  }

  const workspaceId = typeof variables['workspaceId'] === 'string'
    ? variables['workspaceId']
    : '';
  const contentId = typeof variables['contentId'] === 'string'
    ? variables['contentId']
    : '';

  const existing = findStoreItem(workspaceId, contentId);
  if (!existing) {
    return {
      data: {
        unpublishContent: {
          success: false,
          content: null,
          errorCode: errorCode.NotFound,
          errorMessage: 'Content item not found.',
        },
      },
    };
  }

  const unpublished: ContentItem = {
    ...existing,
    publicationStatus: publicationStatus.Draft,
    lastUpdatedAt: new Date().toISOString(),
  };

  upsertStoreItem(unpublished);
  return { data: { unpublishContent: buildSuccessResult(unpublished) } };
};

// ─── Mock link ────────────────────────────────────────────────────────────────

export const mockLink = new ApolloLink((operation) => {
  const { operationName: opName, variables } = operation;

  return new Observable<ApolloLink.Result>((observer) => {
    // ── Timeout scenario (Scenario C): Observable never emits.
    // The feature hook owns the client-side timeout logic (T9).
    if (opName === operationName.PublishContent && hasScenarioFlag(scenarioFlag.PublishTimeout)) {
      // No observer.next() / observer.complete() — intentionally hangs.
      return () => { /* teardown: no-op */ };
    }

    // ── Workspace-alpha delay (Scenario A): 3 000 ms artificial latency.
    if (
      opName === operationName.GetWorkspaceContent &&
      variables['workspaceId'] === WORKSPACE_ALPHA_ID &&
      hasScenarioFlag(scenarioFlag.WorkspaceAlphaDelay)
    ) {
      const timerId = setTimeout(() => {
        observer.next(handleGetWorkspaceContent(variables));
        observer.complete();
      }, 3_000);

      return () => clearTimeout(timerId);
    }

    // ── Route to operation handler.
    // Calling observer.next() directly in each branch avoids a typed
    // intermediate variable (ApolloLink.Result defaults to Record<string,any>
    // which triggers no-unsafe-assignment on any assignment expression).
    //
    // Simulated latency makes the app feel like a real network:
    //   QUERY_DELAY_MS    — loading skeletons and permission fetches are visible
    //   MUTATION_DELAY_MS — in-button spinners are clearly rendered
    const QUERY_DELAY_MS    = 500;
    const MUTATION_DELAY_MS = 900;

    const emitAfter = (ms: number, result: ApolloLink.Result): ReturnType<typeof setTimeout> =>
      setTimeout(() => {
        observer.next(result);
        observer.complete();
      }, ms);

    switch (opName) {
      case operationName.GetWorkspaces: {
        const timerId = emitAfter(QUERY_DELAY_MS, handleGetWorkspaces());
        return () => clearTimeout(timerId);
      }
      case operationName.GetWorkspacePermissions: {
        const timerId = emitAfter(QUERY_DELAY_MS, handleGetWorkspacePermissions(variables));
        return () => clearTimeout(timerId);
      }
      case operationName.GetWorkspaceContent: {
        const timerId = emitAfter(QUERY_DELAY_MS, handleGetWorkspaceContent(variables));
        return () => clearTimeout(timerId);
      }
      case operationName.GetContentDetail: {
        const timerId = emitAfter(QUERY_DELAY_MS, handleGetContentDetail(variables));
        return () => clearTimeout(timerId);
      }
      case operationName.UpdateContentMetadata: {
        const timerId = emitAfter(MUTATION_DELAY_MS, handleUpdateContentMetadata(variables));
        return () => clearTimeout(timerId);
      }
      case operationName.PublishContent: {
        const timerId = emitAfter(MUTATION_DELAY_MS, handlePublishContent(variables));
        return () => clearTimeout(timerId);
      }
      case operationName.UnpublishContent: {
        const timerId = emitAfter(MUTATION_DELAY_MS, handleUnpublishContent(variables));
        return () => clearTimeout(timerId);
      }
      default: {
        console.warn(`[graphql-mocks] Unhandled operation: "${opName}". Add a handler or check the operationName constant.`);
        observer.next({ data: null });
        observer.complete();
      }
    }
  });
});

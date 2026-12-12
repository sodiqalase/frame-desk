import { ApolloLink, Observable } from '@apollo/client';

import {
  scenarioFlag,
  hasScenarioFlag,
  operationName,
  getMockRole,
  registerClearAllCallback,
} from '@/shared/lib/graphql-mock-flags';
import { errorCode, processingStatus, publicationStatus } from './constants';
import type { ContentConnection, ContentItem } from './types';
import { permission, role, rolePermissions, WORKSPACE_ALPHA_ID, WORKSPACE_BETA_ID } from '@/shared/constants';
import type { Permission } from '@/shared/constants';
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

const mockStore = new Map<string, ContentItem[]>([
  [WORKSPACE_ALPHA_ID, alphaItems.map((i) => ({ ...i }))],
  [WORKSPACE_BETA_ID,  betaItems.map((i) => ({ ...i }))],
]);


const getStoreItems = (workspaceId: string): ContentItem[] =>
  mockStore.get(workspaceId) ?? [];

const findStoreItem = (workspaceId: string, contentId: string): ContentItem | null =>
  getStoreItems(workspaceId).find((item) => item.id === contentId) ?? null;

const upsertStoreItem = (updated: ContentItem): void => {
  const items = getStoreItems(updated.workspaceId);
  const index = items.findIndex((item) => item.id === updated.id);
  if (index !== -1) items[index] = updated;
};

export const resetMockStore = (): void => {
  mockStore.set(WORKSPACE_ALPHA_ID, alphaItems.map((i) => ({ ...i })));
  mockStore.set(WORKSPACE_BETA_ID,  betaItems.map((i) => ({ ...i })));
};

registerClearAllCallback(resetMockStore);

const sessionHasPermission = (perm: Permission): boolean =>
  rolePermissions[getMockRole()].includes(perm);

const handleGetWorkspaces = () => ({
  data: { workspaces },
});

const handleGetWorkspacePermissions = (variables: Record<string, unknown>) => {
  const workspaceId = typeof variables['workspaceId'] === 'string'
    ? variables['workspaceId']
    : WORKSPACE_ALPHA_ID;

  if (hasScenarioFlag(scenarioFlag.ActionForbidden)) {
    return {
      data: { workspacePermissions: buildPermissions(workspaceId, role.Viewer) },
    };
  }

  return {
    data: { workspacePermissions: buildPermissions(workspaceId, getMockRole()) },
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

  const pageSize   = typeof variables['pageSize'] === 'number' ? variables['pageSize'] : 20;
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
  if (hasScenarioFlag(scenarioFlag.PublishPermissionDenied)) {
    return { data: { publishContent: permissionDeniedResult } };
  }
  if (hasScenarioFlag(scenarioFlag.ActionForbidden)) {
    return { data: { publishContent: forbiddenResult } };
  }
  if (hasScenarioFlag(scenarioFlag.PublishNotReady)) {
    return { data: { publishContent: contentNotReadyResult } };
  }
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

export const mockLink = new ApolloLink((operation) => {
  const { operationName: opName, variables } = operation;

  return new Observable<ApolloLink.Result>((observer) => {
    if (opName === operationName.PublishContent && hasScenarioFlag(scenarioFlag.PublishTimeout)) {
      return () => {};
    }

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
        if (hasScenarioFlag(scenarioFlag.SwitchWorkspaceFail)) {
          const timerId = setTimeout(() => {
            observer.error(new Error('Network error — permission fetch failed'));
          }, QUERY_DELAY_MS);
          return () => clearTimeout(timerId);
        }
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

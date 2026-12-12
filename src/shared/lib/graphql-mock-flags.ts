import type { Role } from '@/shared/constants';
import { role } from '@/shared/constants';

export const scenarioFlag = {
  WorkspaceAlphaDelay: 'workspace-alpha-delay',
  PublishTimeout: 'publish-timeout',
  PublishPermissionDenied: 'publish-permission-denied',
  PublishNotReady: 'publish-not-ready',
  UnpublishPermissionDenied: 'unpublish-permission-denied',
  PermissionRevoked: 'permission-revoked',
  ActionForbidden: 'action-forbidden',
  SwitchWorkspaceFail: 'switch-workspace-fail',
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

const clearAllCallbacks: (() => void)[] = [];

export const registerClearAllCallback = (cb: () => void): void => {
  clearAllCallbacks.push(cb);
};

export const clearAllFlags = (): void => {
  activeFlags.clear();
  for (const cb of clearAllCallbacks) cb();
};

let mockRole: Role = role.Owner;

export const setMockRole = (newRole: Role): void => {
  mockRole = newRole;
};

export const getMockRole = (): Role => mockRole;

export const operationName = {
  GetWorkspaces: 'GetWorkspaces',
  GetWorkspacePermissions: 'GetWorkspacePermissions',
  GetWorkspaceContent: 'GetWorkspaceContent',
  GetContentDetail: 'GetContentDetail',
  UpdateContentMetadata: 'UpdateContentMetadata',
  PublishContent: 'PublishContent',
  UnpublishContent: 'UnpublishContent',
} as const;

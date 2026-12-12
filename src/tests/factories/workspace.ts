// Prototype factory for Workspace.

import { WORKSPACE_ALPHA_ID } from '@/shared/constants';
import type { Workspace } from '@/shared/types';

const workspacePrototype: Workspace = {
  id: WORKSPACE_ALPHA_ID,
  name: 'Alpha Media',
  slug: WORKSPACE_ALPHA_ID,
};

export const createWorkspace = (overrides: Partial<Workspace> = {}): Workspace => ({
  ...workspacePrototype,
  ...overrides,
});

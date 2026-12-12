import type { RenderOptions, RenderHookOptions } from '@testing-library/react';

export interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  initialPath?: string;
  routePath?: string;
  workspaceId?: string;
}

export interface RenderHookWithProvidersOptions<Props>
  extends Omit<RenderHookOptions<Props>, 'wrapper'> {
  initialPath?: string;
  routePath?: string;
  workspaceId?: string;
}

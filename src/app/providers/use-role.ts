// RoleContext + useRole — separated from role-provider.tsx so Fast Refresh
// is not broken by exporting a non-component from a .tsx file.

import { createContext, useContext } from 'react';

import type { RoleContextValue } from './types';

export const RoleContext = createContext<RoleContextValue | null>(null);

export const useRole = (): RoleContextValue => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider.');
  }
  return context;
};

// RoleProvider — simulates authenticated user role for the FrameDesk assessment.
// Persists the selected role in localStorage so the choice survives a page reload.
// Keeps the GraphQL mock layer in sync via setMockRole.

import { useState, type ReactNode } from 'react';

import { setMockRole } from '@/modules/content/shared/graphql-mocks';
import { role, type Role } from '@/shared/constants';
import { storage } from '@/shared/lib/storage';
import { RoleContext } from './use-role';

const ROLE_STORAGE_KEY = 'framedesk_role';

interface RoleProviderProps {
  children: ReactNode;
  /** Override the initial role — used in tests to inject a specific role. */
  initialRole?: Role;
}

export const RoleProvider = ({ children, initialRole }: RoleProviderProps) => {
  const [currentRole, setCurrentRole] = useState<Role>(() => {
    if (initialRole) return initialRole;
    const stored = storage.get<Role>(ROLE_STORAGE_KEY);
    return stored ?? role.Owner;
  });

  const handleSetRole = (newRole: Role) => {
    setCurrentRole(newRole);
    storage.set(ROLE_STORAGE_KEY, newRole);
    // Keep the mock layer in sync so permissions queries return fresh data.
    setMockRole(newRole);
  };

  return (
    <RoleContext.Provider value={{ role: currentRole, setRole: handleSetRole }}>
      {children}
    </RoleContext.Provider>
  );
};

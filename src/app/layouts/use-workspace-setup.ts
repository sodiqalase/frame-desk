import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import { useWorkspacesApi } from '@/shared/api/use-workspaces-api';
import { paths } from '@/app/routes/paths';
import type { UseWorkspaceSetupResult } from './types';

export const useWorkspaceSetup = (): UseWorkspaceSetupResult => {
  const navigate = useNavigate();
  const { workspaces, isLoading, isError } = useWorkspacesApi();

  useEffect(() => {
    if (!isLoading && !isError && workspaces[0]) {
      void navigate(paths.content.list(workspaces[0].id), { replace: true });
    }
  }, [isLoading, isError, workspaces, navigate]);

  return { isError };
};

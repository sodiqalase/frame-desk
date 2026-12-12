// WorkspaceBoot — app entry point rendered at "/".
//
// Fetches the workspace list, then navigates to the first workspace's content page.
// Renders AppShellSkeleton while loading so the page never appears blank.
// Renders a full-page error state if the query fails.
//
// Permissions are no longer pre-fetched here — WorkspaceProvider derives them
// synchronously from the workspace's default role (no server round-trip needed).

import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { AlertCircle, RefreshCw } from 'lucide-react';

import { useWorkspacesApi } from '@/app/api/use-workspaces-api';
import { paths } from '@/app/routes/paths';

import { AppShellSkeleton } from './app-shell-skeleton';

// ─── Boot error screen ────────────────────────────────────────────────────────
// Full-page error — displayed before the shell is mounted, so it cannot rely on
// the shell's layout or context.

const BootErrorScreen = ({ onRetry }: { onRetry: () => void }) => (
  <div
    role="alert"
    className="flex h-screen flex-col items-center justify-center gap-6 bg-surface-inset"
  >
    <div className="flex size-14 items-center justify-center rounded-full bg-error-surface">
      <AlertCircle className="size-7 text-error" aria-hidden="true" />
    </div>

    <div className="text-center">
      <h1 className="text-base font-semibold text-heading">
        Failed to load FrameDesk
      </h1>
      <p className="mt-1.5 max-w-xs text-sm text-muted">
        Could not reach the workspace data. Check your connection and try again.
      </p>
    </div>

    <button
      onClick={onRetry}
      className="flex items-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <RefreshCw className="size-4" aria-hidden="true" />
      Try again
    </button>
  </div>
);

// ─── WorkspaceBoot ────────────────────────────────────────────────────────────

export const WorkspaceBoot = () => {
  const navigate = useNavigate();
  const { workspaces, isLoading, isError } = useWorkspacesApi();

  // Navigate to the first workspace once the list is ready.
  useEffect(() => {
    if (!isLoading && !isError && workspaces[0]) {
      void navigate(paths.content.list(workspaces[0].id), { replace: true });
    }
  }, [isLoading, isError, workspaces, navigate]);

  if (isError) {
    return <BootErrorScreen onRetry={() => { window.location.reload(); }} />;
  }

  return <AppShellSkeleton />;
};

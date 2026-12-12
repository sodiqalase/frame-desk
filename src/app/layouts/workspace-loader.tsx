// WorkspaceLoader — generic loading and error state for the main content area.
//
// Rendered by ShellContent when permissions for the active workspace are still
// being fetched (loading) or could not be loaded (error).
//
// Intentionally page-agnostic: it does not imitate any specific page layout.
// The sidebar, header and workspace selector remain visible behind it.

import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';

// ─── Loading state ────────────────────────────────────────────────────────────

const WorkspaceLoadingState = () => (
  <div
    role="status"
    aria-label="Loading workspace…"
    className="flex flex-col items-center justify-center gap-3 py-24 text-center"
  >
    <Loader2
      className="size-6 animate-spin text-primary"
      aria-hidden="true"
    />
    <p className="text-sm text-muted">Loading workspace...</p>
  </div>
);

// ─── Error state ──────────────────────────────────────────────────────────────

interface WorkspaceErrorStateProps {
  onRetry: () => void;
}

const WorkspaceErrorState = ({ onRetry }: WorkspaceErrorStateProps) => (
  <div
    role="alert"
    className="flex flex-col items-center justify-center gap-4 py-24 text-center"
  >
    <AlertCircle className="size-7 text-error" aria-hidden="true" />
    <div>
      <p className="text-sm font-medium text-heading">Failed to load workspace</p>
      <p className="mt-1 text-xs text-muted">
        Could not fetch workspace data. Check your connection and try again.
      </p>
    </div>
    <button
      onClick={onRetry}
      className="flex items-center gap-1.5 rounded-md border border-border px-4 py-1.5 text-xs font-medium text-secondary hover:bg-surface-inset focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <RefreshCw className="size-3.5" aria-hidden="true" />
      Retry
    </button>
  </div>
);

// ─── WorkspaceLoader ──────────────────────────────────────────────────────────

interface WorkspaceLoaderProps {
  state: 'loading' | 'error';
  onRetry?: () => void;
}

export const WorkspaceLoader = ({ state, onRetry }: WorkspaceLoaderProps) => {
  if (state === 'error') {
    return <WorkspaceErrorState onRetry={onRetry ?? (() => { window.location.reload(); })} />;
  }
  return <WorkspaceLoadingState />;
};

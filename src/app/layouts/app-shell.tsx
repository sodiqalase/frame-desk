// AppShell — persistent application chrome.
//
// Layout:
//   WorkspaceProvider (owns permissions, role, workspace-switch logic)
//   SidebarProvider
//   ├── AppSidebar (light left panel — white bg, blue active state)
//   └── SidebarInset (white main area)
//       ├── TopBar (trigger · breadcrumb · role · avatar)
//       └── <main> <Outlet /> </main>
//
// Accessibility:
//   • Focus moves to <main> on every route change (screen reader page announce).
//   • Skip link in RootLayout targets #main-content.
//   • SidebarTrigger label: "Toggle sidebar (⌘B)".

import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useParams } from 'react-router';
import { AlertCircle } from 'lucide-react';

import { ScenarioControls } from '@/app/dev/scenario-controls/scenario-controls';
import { WorkspaceProvider } from '@/app/providers/workspace-provider';
import { useWorkspace } from '@/app/providers/workspace-context';
import { useWorkspacesApi } from '@/app/api/use-workspaces-api';
import { AppShellSkeleton } from './app-shell-skeleton';
import { DEFAULT_WORKSPACE_ID } from '@/app/routes/paths';
import type { WorkspaceOutletContext } from '@/shared/types';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/design-system/components/sidebar/sidebar';
import { AppSidebar } from './app-sidebar';
import { RoleSwitcher } from './role-switcher';
import { WorkspaceLoader } from './workspace-loader';

// ─── Breadcrumb ───────────────────────────────────────────────────────────────

interface BreadcrumbItem {
  label: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

const Breadcrumb = ({ items }: BreadcrumbProps) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex items-center gap-1.5 text-sm">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li key={item.label} className="flex items-center gap-1.5">
            {index > 0 && (
              <span aria-hidden="true" className="text-muted">
                /
              </span>
            )}
            {isLast ? (
              <span className="font-medium text-heading" aria-current="page">
                {item.label}
              </span>
            ) : (
              <span className="text-muted">{item.label}</span>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

// ─── TopBar ───────────────────────────────────────────────────────────────────
// Reads workspaceId from WorkspaceContext (committed value only — the spinner
// in WorkspaceSwitcher communicates the in-flight switch to the user).

const TopBar = () => {
  const { workspaceId } = useWorkspace();
  const { workspaces } = useWorkspacesApi();

  const workspaceName =
    workspaces.find((ws) => ws.id === workspaceId)?.name ?? 'Workspace';

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 justify-between sm:justify-start">
      {/* Sidebar toggle */}
      <SidebarTrigger className="-ml-1" />

      {/* Divider — hidden on mobile */}
      <div aria-hidden="true" className="hidden h-5 w-px bg-border sm:block" />

      {/* Breadcrumb — hidden on mobile */}
      <div className="hidden flex-1 sm:block">
        <Breadcrumb
          items={[
            { label: 'Workspaces' },
            { label: workspaceName },
            { label: 'Content' },
          ]}
        />
      </div>

      {/* Right: scenario controls (dev) · role switcher · user avatar */}
      <div className="flex items-center gap-2">
        <ScenarioControls />

        <RoleSwitcher />

        <div
          aria-label="User account"
          role="img"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-xs font-semibold text-white"
        >
          SA
        </div>
      </div>
    </header>
  );
};

// ─── Shell content ────────────────────────────────────────────────────────────
// Injects WorkspaceOutletContext into child routes via <Outlet context={…}>.
// Modules consume it through useWorkspaceContext() (shared/hooks/) so they never
// need to import from app/.

const ShellContent = ({ mainRef }: { mainRef: React.RefObject<HTMLElement | null> }) => {
  const {
    workspaceId,
    permissions,
    permissionsLoading,
    permissionsError,
    isSwitching,
    refetchPermissions,
  } = useWorkspace();

  const outletContext: WorkspaceOutletContext = {
    workspaceId,
    permissions,
    permissionsLoading,
    refetchPermissions,
  };

  // isSwitching is set the moment the user triggers a workspace change, before
  // navigation commits. It covers the cached-permissions case where
  // permissionsLoading never becomes true.
  // The sidebar, header and workspace selector sit outside renderMain — they
  // remain visible during every loading and error state.
  const renderMain = () => {
    if (isSwitching || permissionsLoading) {
      return <WorkspaceLoader state="loading" />;
    }
    if (permissionsError) {
      return <WorkspaceLoader state="error" onRetry={refetchPermissions} />;
    }
    return <Outlet context={outletContext} />;
  };

  return (
    <SidebarProvider className="h-svh">
      <AppSidebar />

      <SidebarInset>
        <TopBar />

        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="flex-1 min-h-0 w-full overflow-x-hidden sm:overflow-x-visible overflow-y-auto sm:overflow-y-scroll outline-none bg-white"
        >
          {renderMain()}
        </main>
      </SidebarInset>

    </SidebarProvider>
  );
};

// ─── InvalidWorkspaceScreen ───────────────────────────────────────────────────
// Shown when the URL contains a workspace ID that does not exist in the
// workspace list — e.g. a user bookmarks a URL and that workspace is later
// removed, or they manually type an incorrect ID.

const InvalidWorkspaceScreen = ({ workspaceId }: { workspaceId: string }) => (
  <div
    role="alert"
    className="flex h-screen flex-col items-center justify-center gap-6 bg-surface-inset"
  >
    <div className="flex size-14 items-center justify-center rounded-full bg-error-surface">
      <AlertCircle className="size-7 text-error" aria-hidden="true" />
    </div>

    <div className="text-center">
      <h1 className="text-base font-semibold text-heading">Workspace not found</h1>
      <p className="mt-1.5 max-w-xs text-sm text-muted">
        <span className="font-mono text-xs">{workspaceId}</span> does not match any
        workspace you have access to.
      </p>
    </div>

    <a
      href="/"
      className="flex items-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      Go to home
    </a>
  </div>
);

// ─── AppShell ─────────────────────────────────────────────────────────────────

export const AppShell = () => {
  const { pathname } = useLocation();
  const { workspaceId = DEFAULT_WORKSPACE_ID } = useParams<{ workspaceId: string }>();
  const mainRef = useRef<HTMLElement>(null);
  const { workspaces, isLoading } = useWorkspacesApi();

  // Move focus to <main> on route changes so screen readers announce the page.
  useEffect(() => {
    mainRef.current?.focus();
  }, [pathname]);

  // While the workspace list is in-flight (direct URL hit, empty Apollo cache)
  // hold off mounting WorkspaceProvider entirely — avoids a flash where the
  // provider briefly renders before we know whether the ID is valid.
  if (isLoading) {
    return <AppShellSkeleton />;
  }

  // Guard: workspace list is ready but the URL ID isn't in it.
  if (workspaces.length > 0 && !workspaces.some((ws) => ws.id === workspaceId)) {
    return <InvalidWorkspaceScreen workspaceId={workspaceId} />;
  }

  // key={workspaceId} ensures WorkspaceProvider remounts on workspace change,
  // giving a fresh Apollo query and clean role state without any manual reset logic.
  return (
    <WorkspaceProvider key={workspaceId} workspaceId={workspaceId}>
      <ShellContent mainRef={mainRef} />
    </WorkspaceProvider>
  );
};

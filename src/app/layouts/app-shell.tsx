import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useParams } from 'react-router';
import { AlertCircle } from 'lucide-react';

import { ScenarioControls } from '@/design-system/components/scenario-controls/scenario-controls';
import { Breadcrumb } from '@/design-system/components/breadcrumb/breadcrumb';
import { WorkspaceProvider } from '@/app/providers/workspace/workspace-provider';
import { useWorkspace } from '@/shared/context/workspace-context';
import { useWorkspacesApi } from '@/shared/api/use-workspaces-api';
import { DEFAULT_WORKSPACE_ID } from '@/app/routes/paths';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/design-system/components/sidebar/sidebar';
import { AppSidebar } from './components/app-sidebar';
import { RoleSwitcher } from './components/role-switcher';
import { WorkspaceLoader } from './components/workspace-loader';
import { PageLoader } from "@/design-system/components/page-loader/page-loader";

const TopBar = () => {
  const { workspaceId } = useWorkspace();
  const { workspaces } = useWorkspacesApi();

  const workspaceName =
    workspaces.find((ws) => ws.id === workspaceId)?.name ?? 'Workspace';

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 justify-between sm:justify-start">
      <SidebarTrigger className="-ml-1" />

      <div aria-hidden="true" className="hidden h-5 w-px bg-border sm:block" />

      <div className="hidden flex-1 sm:block">
        <Breadcrumb
          items={[
            { label: 'Workspaces' },
            { label: workspaceName },
            { label: 'Content' },
          ]}
        />
      </div>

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

const ShellContent = ({ mainRef }: { mainRef: React.RefObject<HTMLElement | null> }) => {
  const {
    permissionsLoading,
    permissionsError,
    refetchPermissions,
    isSwitching,
  } = useWorkspace();

  const renderMain = () => {
    if (isSwitching || permissionsLoading) {
      return <WorkspaceLoader state="loading" />;
    }
    if (permissionsError) {
      return <WorkspaceLoader state="error" onRetry={refetchPermissions} />;
    }
    return <Outlet />;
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
          className="flex-1 min-h-0 w-full overflow-x-hidden sm:overflow-x-visible overflow-y-auto sm:overflow-y-auto outline-none bg-white"
        >
          {renderMain()}
        </main>
      </SidebarInset>

    </SidebarProvider>
  );
};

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

export const AppShell = () => {
  const { pathname } = useLocation();
  const { workspaceId = DEFAULT_WORKSPACE_ID } = useParams<{ workspaceId: string }>();
  const mainRef = useRef<HTMLElement>(null);
  const { workspaces, isLoading } = useWorkspacesApi();

  useEffect(() => {
    mainRef.current?.focus();
  }, [pathname]);

  if (isLoading) {
    return <PageLoader />;
  }

  if (workspaces.length > 0 && !workspaces.some((ws) => ws.id === workspaceId)) {
    return <InvalidWorkspaceScreen workspaceId={workspaceId} />;
  }

  return (
    <WorkspaceProvider key={workspaceId} workspaceId={workspaceId}>
      <ShellContent mainRef={mainRef} />
    </WorkspaceProvider>
  );
};

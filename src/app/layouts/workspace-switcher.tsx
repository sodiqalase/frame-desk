// WorkspaceSwitcher — keyboard-accessible workspace menu.
//
// Workspace switch sequence (async):
//   1. User selects a workspace.
//   2. WorkspaceProvider.switchWorkspace() pre-fetches permissions for the
//      target, sets isSwitching = true.
//   3. While in-flight: trigger shows a spinner and the menu is disabled.
//   4. On success: navigates to the new workspace (spinner clears on unmount).
//   5. On failure: WorkspaceProvider fires a sonner toast; isSwitching resets.
//
// Workspaces come from Apollo cache (populated during boot sequence) — no
// extra network round-trip ever fires here.

import { Button, Menu, MenuItem, MenuTrigger, Popover } from 'react-aria-components';
import { ChevronsUpDown, Check, Loader2 } from 'lucide-react';

import { useWorkspacesApi } from '@/app/api/use-workspaces-api';
import { useWorkspace } from '@/app/providers/workspace-context';
import { cn } from '@/shared/lib/cn';

const workspaceInitials = (name: string): string =>
  name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export const WorkspaceSwitcher = () => {
  const { workspaceId, switchWorkspace, isSwitching } = useWorkspace();
  const { workspaces } = useWorkspacesApi();

  const current = workspaces.find((w) => w.id === workspaceId) ?? workspaces[0];

  // WorkspaceProvider's boot gate guarantees workspaces are present, but
  // guard defensively in case of an unexpected empty list.
  if (!current) return null;

  return (
    <MenuTrigger>
      <Button
        aria-label={
          isSwitching
            ? 'Switching workspace…'
            : `Switch workspace — ${current.name}`
        }
        aria-haspopup="menu"
        isDisabled={isSwitching}
        className={cn(
          'flex w-full items-center gap-2 rounded-md border border-sidebar-border p-2',
          'text-sidebar-foreground outline-none ring-sidebar-ring',
          'hover:bg-sidebar-accent focus-visible:ring-2',
          'disabled:cursor-not-allowed disabled:opacity-60',
          'group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center',
        )}
      >
        {/* Workspace avatar */}
        <div
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-md bg-neutral-950 text-xs font-bold text-sidebar-primary-foreground"
        >
          {workspaceInitials(current.name)}
        </div>

        {/* Name + slug — hidden when sidebar is icon-only */}
        <div className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden items-start">
          <span className="truncate text-xs font-semibold leading-tight">
            {current.name}
          </span>
          <span className="truncate text-2xs leading-tight text-sidebar-muted">
            {isSwitching ? 'Switching…' : current.slug}
          </span>
        </div>

        {/* Spinner while switching; chevron otherwise */}
        {isSwitching ? (
          <Loader2
            className="size-4 shrink-0 animate-spin text-sidebar-muted group-data-[collapsible=icon]:hidden"
            aria-hidden="true"
          />
        ) : (
          <ChevronsUpDown
            className="size-4 shrink-0 text-sidebar-muted group-data-[collapsible=icon]:hidden"
            aria-hidden="true"
          />
        )}
      </Button>

      <Popover
        placement="bottom start"
        offset={4}
        className={cn(
          'w-56 overflow-hidden rounded-lg border border-sidebar-border bg-sidebar shadow-lg outline-none',
          'data-[entering]:animate-in data-[entering]:fade-in-0 data-[entering]:zoom-in-95',
          'data-[exiting]:animate-out data-[exiting]:fade-out-0 data-[exiting]:zoom-out-95',
        )}
      >
        <Menu
          aria-label="Switch workspace"
          className="flex flex-col gap-0.5 p-1.5 outline-none"
          onAction={(key) => {
            switchWorkspace(key.toString());
          }}
        >
          {workspaces.map((ws) => {
            const isActive = ws.id === current.id;
            return (
              <MenuItem
                key={ws.id}
                id={ws.id}
                textValue={ws.name}
                isDisabled={isSwitching}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-sm',
                  'text-sidebar-foreground outline-none',
                  'hover:bg-sidebar-accent focus:bg-sidebar-accent',
                  'disabled:cursor-not-allowed disabled:opacity-50',
                  isActive && 'bg-sidebar-accent font-medium',
                )}
              >
                <div className="flex size-6 shrink-0 items-center justify-center rounded bg-neutral-950 text-2xs font-bold text-sidebar-primary-foreground">
                  {workspaceInitials(ws.name)}
                </div>
                <span className="flex-1 truncate">{ws.name}</span>
                {isActive && (
                  <Check className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                )}
              </MenuItem>
            );
          })}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
};

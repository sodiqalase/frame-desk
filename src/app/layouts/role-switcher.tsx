// RoleSwitcher — dev/demo control for switching the simulated user role.
//
// Calls WorkspaceContext.switchRole() which atomically:
//   1. Updates the GraphQL mock session role.
//   2. Updates local React state.
//   3. Refetches the Apollo permissions cache for the current workspace.
//
// All permission-dependent UI (publish buttons, edit form, etc.) re-renders
// reactively once the new permissions propagate from Apollo into WorkspaceContext.

import { Button, Menu, MenuItem, MenuTrigger, Popover } from 'react-aria-components';
import { ChevronDown } from 'lucide-react';

import { useWorkspace } from '@/app/providers/workspace-context';
import { role } from '@/shared/constants';
import type { Role } from '@/shared/constants';
import { cn } from '@/shared/lib/cn';

const roleLabels: Record<Role, string> = {
  OWNER: 'Owner',
  EDITOR: 'Editor',
  VIEWER: 'Viewer',
};

export const RoleSwitcher = () => {
  const { role: currentRole, switchRole } = useWorkspace();

  return (
    <MenuTrigger>
      <Button
        aria-label={`Current role: ${roleLabels[currentRole]}. Click to switch role.`}
        className={cn(
          'flex items-center gap-1.5 rounded-sm border border-border px-3 py-1 text-xs font-medium',
          'text-secondary outline-none ring-primary hover:bg-surface-inset focus-visible:ring-2',
        )}
      >
        <span className="text-muted">Role:</span>
        <span>{roleLabels[currentRole]}</span>
        <ChevronDown className="size-3 text-muted" aria-hidden="true" />
      </Button>

      <Popover
        placement="bottom end"
        offset={4}
        className={cn(
          'w-40 overflow-hidden rounded-lg border border-border bg-surface shadow-md outline-none',
          'data-[entering]:animate-in data-[entering]:fade-in-0 data-[entering]:zoom-in-95',
          'data-[exiting]:animate-out data-[exiting]:fade-out-0 data-[exiting]:zoom-out-95',
        )}
      >
        <Menu
          aria-label="Switch role"
          className="p-1.5 outline-none"
          onAction={(key) => { void switchRole(key as Role); }}
        >
          {(Object.values(role) as Role[]).map((r) => (
            <MenuItem
              key={r}
              id={r}
              textValue={roleLabels[r]}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-sm text-body outline-none',
                'hover:bg-sidebar-accent focus:bg-sidebar-accent',
                r === currentRole && 'font-medium text-primary',
              )}
            >
              {roleLabels[r]}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
};

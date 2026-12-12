import { Button, Menu, MenuItem, MenuTrigger, Popover } from 'react-aria-components'
import { ChevronDown } from 'lucide-react'

import { useWorkspace } from '@/shared/context/workspace-context'
import { role, roleLabels } from '@/shared/constants'
import type { Role } from '@/shared/constants'
import { cn } from '@/shared/lib/cn'

export const RoleSwitcher = () => {
  const { role: currentRole, switchRole, isSwitching } = useWorkspace()

  return (
    <MenuTrigger>
      <Button
        aria-label={`Current role: ${roleLabels[currentRole]}. Click to switch role.`}
        isDisabled={isSwitching}
        className={cn(
          'flex items-center gap-1.5 rounded-sm border border-border px-3 py-1 text-xs font-medium',
          'text-secondary ring-primary outline-none hover:bg-surface-inset focus-visible:ring-2',
          'disabled:pointer-events-none disabled:opacity-50',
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
          onAction={(key) => {
            void switchRole(key as Role)
          }}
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
  )
}

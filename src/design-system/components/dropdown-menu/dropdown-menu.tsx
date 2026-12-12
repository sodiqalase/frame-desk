// DropdownMenu — react-aria-components Menu wrapped in design-system tokens.
//
// Composable API:
//
//   <DropdownMenu>
//     <DropdownMenuTrigger aria-label="Open menu">
//       <MoreHorizontal className="size-4" />
//     </DropdownMenuTrigger>
//     <DropdownMenuContent>
//       <DropdownMenuItem id="action-a" onAction={handleA}>Action A</DropdownMenuItem>
//       <DropdownMenuSeparator />
//       <DropdownMenuItem id="action-b" onAction={handleB}>Action B</DropdownMenuItem>
//     </DropdownMenuContent>
//   </DropdownMenu>
//
// Accessibility:
//   • MenuTrigger manages aria-haspopup, aria-expanded and focus return.
//   • Menu receives focus on open; arrow keys navigate; Escape closes.
//   • Give the trigger a descriptive aria-label (e.g. "Actions for <item>").

import * as React from 'react';
import {
  Button,
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
  Separator,
} from 'react-aria-components';
import type {
  ButtonProps,
  MenuItemProps,
  MenuProps,
  MenuTriggerProps,
  PopoverProps,
  SeparatorProps,
} from 'react-aria-components';

import { cn } from '@/shared/lib/cn';

// ─── DropdownMenu (root) ──────────────────────────────────────────────────────

export const DropdownMenu = (props: MenuTriggerProps) => <MenuTrigger {...props} />;
DropdownMenu.displayName = 'DropdownMenu';

// ─── DropdownMenuTrigger ──────────────────────────────────────────────────────

export const DropdownMenuTrigger = ({
  className,
  ...props
}: ButtonProps & { className?: string }) => (
  <Button
    className={cn(
      'flex size-7 items-center justify-center rounded text-muted outline-none',
      'hover:bg-surface-inset hover:text-body',
      'focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
      'pressed:bg-surface-inset',
      'disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    {...props}
  />
);
DropdownMenuTrigger.displayName = 'DropdownMenuTrigger';

// ─── DropdownMenuContent ──────────────────────────────────────────────────────

interface DropdownMenuContentProps<T extends object>
  extends Omit<MenuProps<T>, 'children'> {
  children: React.ReactNode;
  popoverClassName?: string;
  popoverProps?: Omit<PopoverProps, 'children'>;
}

export const DropdownMenuContent = <T extends object>({
  children,
  popoverClassName,
  popoverProps,
  className,
  ...menuProps
}: DropdownMenuContentProps<T>) => (
  <Popover
    offset={4}
    {...popoverProps}
    className={cn(
      'min-w-36 overflow-hidden rounded-md border border-border bg-surface shadow-md outline-none',
      'data-[entering]:animate-in data-[entering]:fade-in-0 data-[entering]:zoom-in-95',
      'data-[exiting]:animate-out data-[exiting]:fade-out-0 data-[exiting]:zoom-out-95',
      popoverClassName,
    )}
  >
    <Menu
      className={cn('p-1.5 outline-none', className)}
      {...menuProps}
    >
      {children}
    </Menu>
  </Popover>
);
DropdownMenuContent.displayName = 'DropdownMenuContent';

// ─── DropdownMenuItem ─────────────────────────────────────────────────────────

export const DropdownMenuItem = ({
  className,
  children,
  ...props
}: MenuItemProps & { className?: string }) => (
  <MenuItem
    className={cn(
      'flex cursor-pointer select-none items-center gap-2 rounded-md px-3 py-2 text-sm text-body outline-none',
      'hover:bg-sidebar-accent focus:bg-sidebar-accent',
      'data-[focused]:bg-sidebar-accent',
      'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
      className,
    )}
    {...props}
  >
    {children}
  </MenuItem>
);
DropdownMenuItem.displayName = 'DropdownMenuItem';

// ─── DropdownMenuSeparator ────────────────────────────────────────────────────

export const DropdownMenuSeparator = ({
  className,
  ...props
}: SeparatorProps & { className?: string }) => (
  <Separator
    className={cn('-mx-1 my-1 border-t border-border', className)}
    {...props}
  />
);
DropdownMenuSeparator.displayName = 'DropdownMenuSeparator';

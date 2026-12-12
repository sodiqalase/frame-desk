// Select — react-aria-components primitives wrapped in design-system tokens.
//
// API mirrors shadcn/ui Select pattern so callers stay consistent:
//
//   <SelectRoot aria-label="…" selectedKey={v} onSelectionChange={onChange}>
//     <SelectTrigger placeholder="Pick one…" />
//     <SelectContent>
//       <SelectItem id="a">Option A</SelectItem>
//       <SelectItem id="b">Option B</SelectItem>
//     </SelectContent>
//   </SelectRoot>
//
// Accessibility:
//   • Label association handled by react-aria's internal id management.
//   • aria-invalid wired via isInvalid prop on SelectRoot.
//   • Keyboard: Space/Enter opens; Arrow keys navigate; Escape closes.
//   • Screen reader: announces listbox options with role="option".

import * as React from 'react';
import {
  Button,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  Text,
} from 'react-aria-components';
import type {
  ButtonProps,
  ListBoxItemProps,
  PopoverProps,
  SelectProps,
} from 'react-aria-components';
import { ChevronDown } from 'lucide-react';

import { cn } from '@/shared/lib/cn';

// ─── SelectRoot ───────────────────────────────────────────────────────────────

export const SelectRoot = <T extends object>({
  className,
  ...props
}: SelectProps<T> & { className?: string }) => (
  <Select className={cn('flex flex-col gap-1.5', className)} {...props} />
);
SelectRoot.displayName = 'SelectRoot';

// ─── SelectLabel ─────────────────────────────────────────────────────────────

export const SelectLabel = ({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof Label>) => (
  <Label className={cn('text-sm font-medium text-heading', className)} {...props} />
);
SelectLabel.displayName = 'SelectLabel';

// ─── SelectTrigger ────────────────────────────────────────────────────────────

interface SelectTriggerProps extends ButtonProps {
  placeholder?: string;
  className?: string;
}

export const SelectTrigger = ({ placeholder, className, ...props }: SelectTriggerProps) => (
  <Button
    className={cn(
      'flex h-9 w-full items-center justify-between gap-2 rounded-md border border-border-input bg-surface px-3',
      'text-sm text-body outline-none transition-colors',
      'hover:bg-surface-inset',
      'focus-visible:ring-2 focus-visible:ring-primary',
      'pressed:bg-surface-inset',
      // isInvalid state: react-aria sets data-invalid on the Select root
      'group-invalid:border-error',
      'disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    {...props}
  >
    <SelectValue className="flex-1 text-left data-[placeholder]:text-muted">
      {({ selectedText, isPlaceholder }) =>
        isPlaceholder || !selectedText ? (
          <span className="text-muted">{placeholder}</span>
        ) : (
          selectedText
        )
      }
    </SelectValue>
    <ChevronDown className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
  </Button>
);
SelectTrigger.displayName = 'SelectTrigger';

// ─── SelectContent ────────────────────────────────────────────────────────────

interface SelectContentProps extends Omit<PopoverProps, 'children'> {
  children: React.ReactNode;
  className?: string;
}

export const SelectContent = ({ children, className, ...props }: SelectContentProps) => (
  <Popover
    offset={4}
    className={cn(
      'min-w-[var(--trigger-width)] overflow-hidden rounded-md border border-border bg-surface shadow-md outline-none',
      'data-[entering]:animate-in data-[entering]:fade-in-0 data-[entering]:zoom-in-95',
      'data-[exiting]:animate-out data-[exiting]:fade-out-0 data-[exiting]:zoom-out-95',
      className,
    )}
    {...props}
  >
    <ListBox className="max-h-60 overflow-y-auto p-1 outline-none">
      {children}
    </ListBox>
  </Popover>
);
SelectContent.displayName = 'SelectContent';

// ─── SelectItem ───────────────────────────────────────────────────────────────

export const SelectItem = ({ className, children, ...props }: ListBoxItemProps & { className?: string }) => (
  <ListBoxItem
    className={cn(
      'flex cursor-pointer select-none items-center rounded-sm px-3 py-1.5 text-sm text-body outline-none',
      'hover:bg-sidebar-accent focus:bg-sidebar-accent',
      'data-[selected]:font-medium data-[selected]:text-primary',
      'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
      className,
    )}
    {...props}
  >
    {children}
  </ListBoxItem>
);
SelectItem.displayName = 'SelectItem';

// ─── SelectErrorMessage ───────────────────────────────────────────────────────

export const SelectErrorMessage = ({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof Text>) => (
  <Text
    slot="errorMessage"
    className={cn('text-xs text-error', className)}
    {...props}
  />
);
SelectErrorMessage.displayName = 'SelectErrorMessage';

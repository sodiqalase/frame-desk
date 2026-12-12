// Input + Field primitives — react-aria variant.
//
// TextField wraps react-aria's accessibility primitives:
//   <Field>  → groups label + input + description + error
//   <Input>  → styled text input (renders native <input>)
//
// Accessibility:
//   • Label is always associated via react-aria's internal id management
//   • aria-invalid + aria-describedby set by TextField when validationState="invalid"
//   • Visible focus ring on keyboard navigation

import * as React from 'react';
import {
  Input as AriaInput,
  Label as AriaLabel,
  TextField,
  Text,
} from 'react-aria-components';
import type {
  InputProps as AriaInputProps,
  LabelProps,
  TextProps,
} from 'react-aria-components';

import { cn } from '@/shared/lib/cn';

// ─── Field (root wrapper) ─────────────────────────────────────────────────────

export const Field = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { className?: string }
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex flex-col gap-1.5', className)} {...props} />
));
Field.displayName = 'Field';

// ─── FieldLabel ───────────────────────────────────────────────────────────────

export const FieldLabel = ({ className, ...props }: LabelProps & { className?: string }) => (
  <AriaLabel
    className={cn('text-sm font-medium text-heading', className)}
    {...props}
  />
);
FieldLabel.displayName = 'FieldLabel';

// ─── FieldDescription ─────────────────────────────────────────────────────────

export const FieldDescription = ({ className, slot = 'description', ...props }: TextProps & { className?: string }) => (
  <Text
    slot={slot}
    className={cn('text-xs text-muted', className)}
    {...props}
  />
);
FieldDescription.displayName = 'FieldDescription';

// ─── TextField (controlled wrapper) ──────────────────────────────────────────

export { TextField };

// ─── Input ────────────────────────────────────────────────────────────────────

export const Input = React.forwardRef<
  HTMLInputElement,
  AriaInputProps & { className?: string }
>(({ className, ...props }, ref) => (
  <AriaInput
    ref={ref}
    className={cn(
      'flex h-9 w-full rounded-md border border-border-input bg-surface px-3 py-1',
      'text-sm text-body placeholder:text-muted',
      'outline-none transition-colors',
      'focus:border-primary focus:ring-2 focus:ring-primary/20',
      'disabled:cursor-not-allowed disabled:opacity-50',
      'invalid:border-error invalid:ring-error/20',
      className,
    )}
    {...props}
  />
));
Input.displayName = 'Input';

// ─── SearchInput (input with leading search icon slot) ────────────────────────
// Convenience wrapper — renders a search icon inside the input's left slot.

interface SearchInputProps extends AriaInputProps {
  className?: string;
  containerClassName?: string;
  icon?: React.ReactNode;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, containerClassName, icon, ...props }, ref) => (
    <div className={cn('relative flex items-center', containerClassName)}>
      {icon && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 flex items-center text-muted"
        >
          {icon}
        </span>
      )}
      <AriaInput
        ref={ref}
        className={cn(
          'flex h-9 w-full rounded-md border border-border-input bg-surface py-1 text-sm text-body',
          'placeholder:text-muted outline-none transition-colors',
          'focus:border-primary focus:ring-2 focus:ring-primary/20',
          'disabled:cursor-not-allowed disabled:opacity-50',
          icon ? 'pl-9 pr-3' : 'px-3',
          className,
        )}
        {...props}
      />
    </div>
  ),
);
SearchInput.displayName = 'SearchInput';

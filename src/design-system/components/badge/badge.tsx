// Badge — status chip primitive.
// Variants map to the design token colour groups (success, warning, error, neutral).

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/shared/lib/cn';

const badgeVariants = cva(
  'inline-flex items-center rounded-sm px-2 py-0.5 text-2xs font-medium',
  {
    variants: {
      variant: {
        success: 'bg-success-chip-bg text-success-text',
        warning: 'bg-warning-chip-bg text-warning-text',
        error:   'bg-error-chip-bg text-error-text',
        info:    'bg-info-surface text-info-text',
        neutral: 'bg-neutral-200 text-neutral-800',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge = ({ className, variant, ...props }: BadgeProps) => (
  <span className={cn(badgeVariants({ variant }), className)} {...props} />
);
Badge.displayName = 'Badge';

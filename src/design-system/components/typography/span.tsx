import { cn } from '@/shared/lib/cn';
import { spanVariants } from './variants';
import type { SpanProps } from './types';

export const Span = ({ size, color, className, children, ...props }: SpanProps) => (
  <span className={cn(spanVariants({ size, color }), className)} {...props}>
    {children}
  </span>
);

import { cn } from '@/shared/lib/cn';
import { smallVariants } from './variants';
import type { SmallProps } from './types';

export const Small = ({ color, className, children, ...props }: SmallProps) => (
  <small className={cn(smallVariants({ color }), className)} {...props}>
    {children}
  </small>
);

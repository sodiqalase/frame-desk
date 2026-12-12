import { cn } from '@/shared/lib/cn';
import { bodyVariants } from './variants';
import type { BodyProps } from './types';

export const Body = ({ as: Tag = 'p', color, className, children, ...props }: BodyProps) => (
  <Tag className={cn(bodyVariants({ color }), className)} {...props}>
    {children}
  </Tag>
);

import { cn } from '@/shared/lib/cn';
import { bodySmallVariants } from './variants';
import type { BodySmallProps } from './types';

export const BodySmall = ({
  as: Tag = 'p',
  color,
  className,
  children,
  ...props
}: BodySmallProps) => (
  <Tag className={cn(bodySmallVariants({ color }), className)} {...props}>
    {children}
  </Tag>
);

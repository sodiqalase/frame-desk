import { cn } from '@/shared/lib/cn';
import { headingVariants } from './variants';
import type { HeadingProps } from './types';

export const Heading = ({
  as: Tag = 'h2',
  size,
  color,
  className,
  children,
  ...props
}: HeadingProps) => (
  <Tag
    className={cn(headingVariants({ level: Tag, size, color }), className)}
    {...props}
  >
    {children}
  </Tag>
);

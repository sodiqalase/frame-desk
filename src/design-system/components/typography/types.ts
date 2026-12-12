import type { VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';
import type {
  bodySmallVariants,
  bodyVariants,
  headingVariants,
  smallVariants,
  spanVariants,
} from './variants';

export type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

export type BodyAs = 'p' | 'div';

export type HeadingProps = Omit<VariantProps<typeof headingVariants>, 'level'> & {
  as?: HeadingLevel;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'h1'>, 'color'>;

export type BodyProps = VariantProps<typeof bodyVariants> & {
  as?: BodyAs;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'p'>, 'color'>;

export type BodySmallProps = VariantProps<typeof bodySmallVariants> & {
  as?: BodyAs;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'p'>, 'color'>;

export type SpanProps = VariantProps<typeof spanVariants> & {
  className?: string;
} & Omit<ComponentPropsWithoutRef<'span'>, 'color'>;

export type SmallProps = VariantProps<typeof smallVariants> & {
  className?: string;
} & Omit<ComponentPropsWithoutRef<'small'>, 'color'>;

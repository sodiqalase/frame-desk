import { cva } from 'class-variance-authority';

const colorVariant = {
  heading: 'text-heading',
  body: 'text-body',
  secondary: 'text-secondary',
  muted: 'text-muted',
  subtle: 'text-subtle',
  link: 'text-link',
} as const;

const sizeVariant = {
  '2xl': 'text-2xl',
  base: 'text-base',
  sm: 'text-sm',
  xs: 'text-xs',
  '2xs': 'text-2xs',
} as const;

export const headingVariants = cva('font-mono', {
  variants: {
    level: {
      h1: 'text-2xl font-semibold leading-[1.3] tracking-subtitle',
      h2: 'text-2xl font-semibold leading-[1.3] tracking-subtitle',
      h3: 'text-base font-medium leading-[1.5] tracking-title',
      h4: 'text-base font-medium leading-[1.5] tracking-title',
      h5: 'text-sm font-medium leading-[1.5] tracking-body',
      h6: 'text-xs font-medium leading-[1.5] tracking-body-small',
    },
    size: sizeVariant,
    color: colorVariant,
  },
  defaultVariants: {
    level: 'h2',
    color: 'heading',
  },
});

export const bodyVariants = cva('text-sm tracking-body', {
  variants: { color: colorVariant },
  defaultVariants: { color: 'body' },
});

export const bodySmallVariants = cva('text-xs tracking-body-small', {
  variants: { color: colorVariant },
  defaultVariants: { color: 'secondary' },
});

export const spanVariants = cva('', {
  variants: {
    size: sizeVariant,
    color: colorVariant,
  },
});

export const smallVariants = cva('text-2xs tracking-body-small', {
  variants: { color: colorVariant },
  defaultVariants: { color: 'muted' },
});

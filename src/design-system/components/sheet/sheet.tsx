import * as React from 'react';
import { X } from 'lucide-react';
import {
  Button,
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
  Text,
} from 'react-aria-components';
import type {
  DialogProps,
  ModalOverlayProps,
} from 'react-aria-components';

import { cn } from '@/shared/lib/cn';

export const SheetOverlay = React.forwardRef<
  HTMLDivElement,
  ModalOverlayProps & { className?: string }
>(({ className, ...props }, ref) => (
  <ModalOverlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-black/40',
      'data-[entering]:animate-in data-[entering]:fade-in-0',
      'data-[exiting]:animate-out data-[exiting]:fade-out-0',
      className,
    )}
    {...props}
  />
));
SheetOverlay.displayName = 'SheetOverlay';

interface SheetContentProps extends DialogProps {
  className?: string;
  children?: React.ReactNode;
  side?: 'right' | 'bottom';
}

export const SheetContent = React.forwardRef<HTMLDivElement, SheetContentProps>(
  ({ className, children, side = 'right', ...props }, ref) => (
    <Modal
      className={cn(
        'fixed z-50 flex flex-col bg-surface shadow-lg outline-none duration-300 ease-in-out',
        side === 'right' && [
          'inset-y-0 right-0 h-full w-full max-w-[480px]',
          'data-[entering]:animate-in data-[entering]:slide-in-from-right',
          'data-[exiting]:animate-out data-[exiting]:slide-out-to-right',
        ],
        side === 'bottom' && [
          'inset-x-0 bottom-0 w-full max-h-[70vh] rounded-t-2xl',
          'data-[entering]:animate-in data-[entering]:slide-in-from-bottom',
          'data-[exiting]:animate-out data-[exiting]:slide-out-to-bottom',
        ],
      )}
    >
      <Dialog
        ref={ref}
        className={cn('flex h-full flex-col outline-none', className)}
        {...props}
      >
        {children}
      </Dialog>
    </Modal>
  ),
);
SheetContent.displayName = 'SheetContent';

export const SheetHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex items-start justify-between border-b border-border px-6 py-4',
      className,
    )}
    {...props}
  />
);
SheetHeader.displayName = 'SheetHeader';

export const SheetTitle = ({
  className,
  ...props
}: React.ComponentProps<typeof Heading>) => (
  <Heading
    slot="title"
    level={2}
    className={cn('text-base font-semibold text-heading', className)}
    {...props}
  />
);
SheetTitle.displayName = 'SheetTitle';

export const SheetDescription = ({
  className,
  ...props
}: React.ComponentProps<typeof Text>) => (
  <Text
    slot="description"
    className={cn('text-sm text-muted', className)}
    {...props}
  />
);
SheetDescription.displayName = 'SheetDescription';

export const SheetCloseButton = ({ className }: { className?: string }) => (
  <Button
    slot="close"
    aria-label="Close panel"
    className={cn(
      'flex size-8 shrink-0 items-center justify-center rounded-md outline-none',
      'text-muted hover:bg-surface-inset hover:text-body',
      'focus-visible:ring-2 focus-visible:ring-primary',
      className,
    )}
  >
    <X className="size-4" aria-hidden="true" />
  </Button>
);
SheetCloseButton.displayName = 'SheetCloseButton';

export const SheetBody = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn('flex-1 overflow-y-auto px-6 py-4', className)}
    {...props}
  />
);
SheetBody.displayName = 'SheetBody';

export const SheetFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex items-center justify-end gap-2 border-t border-border px-6 py-4',
      className,
    )}
    {...props}
  />
);
SheetFooter.displayName = 'SheetFooter';

export { ModalOverlay as SheetRoot };

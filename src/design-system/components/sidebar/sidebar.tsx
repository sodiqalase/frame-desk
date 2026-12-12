// Sidebar primitives — react-aria variant.
//
// Accessibility layer:
//   • Mobile off-canvas drawer  → react-aria ModalOverlay / Modal / Dialog
//   • Collapsed icon tooltips   → react-aria TooltipTrigger / Tooltip
//   • Navigation links          → react-aria Link (honours app RouterProvider)
//   • Action buttons            → react-aria Button
//
// API matches the shadcn sidebar API. The one intentional deviation:
// SidebarMenuLink is a separate component from SidebarMenuButton so the
// type system stays strict with no `any`.

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { PanelLeft } from 'lucide-react';
import {
  Button,
  Dialog,
  Link,
  Modal,
  ModalOverlay,
  Tooltip,
  TooltipTrigger,
} from 'react-aria-components';

import { useIsMobile } from '@/shared/hooks/use-is-mobile';
import { cn } from '@/shared/lib/cn';
import { SidebarContext, useSidebar } from './use-sidebar';

// ─── Constants ────────────────────────────────────────────────────────────────

const SIDEBAR_COOKIE_NAME = 'sidebar_state';
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const SIDEBAR_WIDTH = '16rem';
const SIDEBAR_WIDTH_MOBILE = '18rem';
const SIDEBAR_WIDTH_ICON = '3rem';
const SIDEBAR_KEYBOARD_SHORTCUT = 'b';

// ─── Provider ─────────────────────────────────────────────────────────────────

interface SidebarProviderProps {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const SidebarProvider = React.forwardRef<HTMLDivElement, SidebarProviderProps>(
  (
    {
      defaultOpen = true,
      open: openProp,
      onOpenChange: setOpenProp,
      className,
      style,
      children,
    },
    ref,
  ) => {
    const isMobile = useIsMobile();
    const [openMobile, setOpenMobile] = React.useState(false);
    const [_open, _setOpen] = React.useState(defaultOpen);

    const open = openProp ?? _open;

    const setOpen = React.useCallback(
      (value: boolean | ((prev: boolean) => boolean)) => {
        const next = typeof value === 'function' ? value(open) : value;
        if (setOpenProp) {
          setOpenProp(next);
        } else {
          _setOpen(next);
        }
        document.cookie = `${SIDEBAR_COOKIE_NAME}=${next}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
      },
      [open, setOpenProp],
    );

    const toggleSidebar = React.useCallback(() => {
      if (isMobile) {
        setOpenMobile((prev) => !prev);
      } else {
        setOpen((prev) => !prev);
      }
    }, [isMobile, setOpen]);

    // ⌘B / Ctrl+B keyboard shortcut
    React.useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === SIDEBAR_KEYBOARD_SHORTCUT && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          toggleSidebar();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [toggleSidebar]);

    const state: 'expanded' | 'collapsed' = open ? 'expanded' : 'collapsed';

    const contextValue = React.useMemo(
      () => ({ state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar }),
      [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar],
    );

    return (
      <SidebarContext.Provider value={contextValue}>
        <div
          ref={ref}
          style={
            {
              '--sidebar-width': SIDEBAR_WIDTH,
              '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
              ...style,
            } as React.CSSProperties
          }
          className={cn(
            'group/sidebar-wrapper flex min-h-svh w-full has-[[data-variant=inset]]:bg-sidebar',
            className,
          )}
        >
          {children}
        </div>
      </SidebarContext.Provider>
    );
  },
);
SidebarProvider.displayName = 'SidebarProvider';

// ─── Sidebar ──────────────────────────────────────────────────────────────────

interface SidebarProps extends React.ComponentProps<'div'> {
  side?: 'left' | 'right';
  variant?: 'sidebar' | 'floating' | 'inset';
  collapsible?: 'offcanvas' | 'icon' | 'none';
}

export const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(
  (
    {
      side = 'left',
      variant = 'sidebar',
      collapsible = 'offcanvas',
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const { isMobile, state, openMobile, setOpenMobile } = useSidebar();

    // Non-collapsible: simple fixed panel
    if (collapsible === 'none') {
      return (
        <div
          ref={ref}
          className={cn(
            'flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground',
            className,
          )}
          {...props}
        >
          {children}
        </div>
      );
    }

    // Mobile: react-aria modal off-canvas drawer
    if (isMobile) {
      return (
        <ModalOverlay
          isOpen={openMobile}
          onOpenChange={setOpenMobile}
          isDismissable
          className="fixed inset-0 z-50 bg-black/50"
        >
          <Modal
            style={
              { '--sidebar-width-mobile': SIDEBAR_WIDTH_MOBILE } as React.CSSProperties
            }
            className={cn(
              'fixed inset-y-0 z-50 h-full w-(--sidebar-width-mobile) bg-sidebar',
              side === 'left' ? 'left-0' : 'right-0',
            )}
          >
            <Dialog aria-label="Application sidebar" className="flex h-full flex-col outline-none">
              <div
                data-sidebar="sidebar"
                data-mobile="true"
                className="flex h-full w-full flex-col text-sidebar-foreground"
              >
                {children}
              </div>
            </Dialog>
          </Modal>
        </ModalOverlay>
      );
    }

    // Desktop: fixed panel with collapse support
    return (
      <div
        ref={ref}
        className="group peer hidden text-sidebar-foreground md:block"
        data-state={state}
        data-collapsible={state === 'collapsed' ? collapsible : ''}
        data-variant={variant}
        data-side={side}
      >
        {/* Width placeholder keeps the layout from collapsing */}
        <div
          className={cn(
            'relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear',
            'group-data-[collapsible=offcanvas]:w-0',
            variant === 'floating' || variant === 'inset'
              ? 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)_+_1rem)]'
              : 'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
          )}
        />
        {/* Fixed panel */}
        <div
          className={cn(
            'fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width)',
            'transition-[left,right,width] duration-200 ease-linear md:flex',
            side === 'left'
              ? 'left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]'
              : 'right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]',
            variant === 'floating' || variant === 'inset'
              ? 'p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)_+_1rem_+_2px)]'
              : [
                  'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
                  'group-data-[side=left]:border-r group-data-[side=right]:border-l',
                  'border-sidebar-border',
                ],
            className,
          )}
          {...props}
        >
          <div
            data-sidebar="sidebar"
            className={cn(
              'flex h-full w-full flex-col bg-sidebar',
              'group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border',
              'group-data-[variant=floating]:border-sidebar-border group-data-[variant=floating]:shadow',
            )}
          >
            {children}
          </div>
        </div>
      </div>
    );
  },
);
Sidebar.displayName = 'Sidebar';

// ─── SidebarTrigger ───────────────────────────────────────────────────────────

export const SidebarTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button>
>(({ className, onPress, ...props }, ref) => {
  const { toggleSidebar } = useSidebar();

  return (
    <Button
      ref={ref}
      data-sidebar="trigger"
      aria-label="Toggle sidebar (⌘B)"
      className={cn(
        'flex size-7 shrink-0 items-center justify-center rounded-md outline-none',
        'text-foreground/60 hover:text-foreground',
        'hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-primary',
        className,
      )}
      onPress={(e) => {
        onPress?.(e);
        toggleSidebar();
      }}
      {...props}
    >
      <PanelLeft className="size-4" />
    </Button>
  );
});
SidebarTrigger.displayName = 'SidebarTrigger';

// ─── SidebarRail ──────────────────────────────────────────────────────────────

export const SidebarRail = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<'button'>
>(({ className, ...props }, ref) => {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      ref={ref}
      data-sidebar="rail"
      aria-label="Toggle sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle Sidebar"
      className={cn(
        'absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear sm:flex',
        'after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] hover:after:bg-sidebar-border',
        'group-data-[side=left]:-right-4 group-data-[side=right]:left-0',
        '[[data-side=left]_&]:cursor-w-resize [[data-side=right]_&]:cursor-e-resize',
        '[[data-side=left][data-state=collapsed]_&]:cursor-e-resize',
        '[[data-side=right][data-state=collapsed]_&]:cursor-w-resize',
        'group-data-[collapsible=offcanvas]:translate-x-0',
        'group-data-[collapsible=offcanvas]:after:left-full',
        'group-data-[collapsible=offcanvas]:hover:bg-sidebar',
        '[[data-side=left][data-collapsible=offcanvas]_&]:-right-2',
        '[[data-side=right][data-collapsible=offcanvas]_&]:-left-2',
        className,
      )}
      {...props}
    />
  );
});
SidebarRail.displayName = 'SidebarRail';

// ─── SidebarInset ─────────────────────────────────────────────────────────────

export const SidebarInset = React.forwardRef<HTMLDivElement, React.ComponentProps<'main'>>(
  ({ className, ...props }, ref) => (
    <main
      ref={ref}
      className={cn(
        'relative flex w-full min-w-0 flex-1 flex-col bg-background',
        'md:peer-data-[variant=inset]:m-2',
        'md:peer-data-[state=collapsed]:peer-data-[variant=inset]:ml-2',
        'md:peer-data-[variant=inset]:ml-0',
        'md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow',
        className,
      )}
      {...props}
    />
  ),
);
SidebarInset.displayName = 'SidebarInset';

// ─── SidebarHeader ────────────────────────────────────────────────────────────

export const SidebarHeader = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-sidebar="header"
      className={cn('flex flex-col gap-2 p-2', className)}
      {...props}
    />
  ),
);
SidebarHeader.displayName = 'SidebarHeader';

// ─── SidebarFooter ────────────────────────────────────────────────────────────

export const SidebarFooter = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-sidebar="footer"
      className={cn('flex flex-col gap-2 p-2', className)}
      {...props}
    />
  ),
);
SidebarFooter.displayName = 'SidebarFooter';

// ─── SidebarSeparator ─────────────────────────────────────────────────────────

export const SidebarSeparator = React.forwardRef<HTMLHRElement, React.ComponentProps<'hr'>>(
  ({ className, ...props }, ref) => (
    <hr
      ref={ref}
      data-sidebar="separator"
      className={cn('mx-2 my-0 border-t border-sidebar-border', className)}
      {...props}
    />
  ),
);
SidebarSeparator.displayName = 'SidebarSeparator';

// ─── SidebarContent ───────────────────────────────────────────────────────────

export const SidebarContent = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-sidebar="content"
      className={cn(
        'flex min-h-0 flex-1 flex-col gap-2 overflow-auto',
        'group-data-[collapsible=icon]:overflow-hidden',
        className,
      )}
      {...props}
    />
  ),
);
SidebarContent.displayName = 'SidebarContent';

// ─── SidebarGroup ─────────────────────────────────────────────────────────────

export const SidebarGroup = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-sidebar="group"
      className={cn('relative flex w-full min-w-0 flex-col p-2', className)}
      {...props}
    />
  ),
);
SidebarGroup.displayName = 'SidebarGroup';

// ─── SidebarGroupLabel ────────────────────────────────────────────────────────

export const SidebarGroupLabel = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-sidebar="group-label"
      className={cn(
        'flex h-8 shrink-0 items-center rounded-md px-2',
        'text-xs font-medium text-sidebar-foreground/70',
        'outline-none ring-sidebar-ring transition-[margin,opacity] duration-200 ease-linear',
        'focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0',
        'group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0',
        className,
      )}
      {...props}
    />
  ),
);
SidebarGroupLabel.displayName = 'SidebarGroupLabel';

// ─── SidebarGroupContent ──────────────────────────────────────────────────────

export const SidebarGroupContent = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-sidebar="group-content"
      className={cn('w-full text-sm', className)}
      {...props}
    />
  ),
);
SidebarGroupContent.displayName = 'SidebarGroupContent';

// ─── SidebarMenu ──────────────────────────────────────────────────────────────

export const SidebarMenu = React.forwardRef<HTMLUListElement, React.ComponentProps<'ul'>>(
  ({ className, ...props }, ref) => (
    <ul
      ref={ref}
      data-sidebar="menu"
      className={cn('flex w-full min-w-0 flex-col gap-1', className)}
      {...props}
    />
  ),
);
SidebarMenu.displayName = 'SidebarMenu';

// ─── SidebarMenuItem ──────────────────────────────────────────────────────────

export const SidebarMenuItem = React.forwardRef<HTMLLIElement, React.ComponentProps<'li'>>(
  ({ className, ...props }, ref) => (
    <li
      ref={ref}
      data-sidebar="menu-item"
      className={cn('group/menu-item relative', className)}
      {...props}
    />
  ),
);
SidebarMenuItem.displayName = 'SidebarMenuItem';

// ─── SidebarMenuButton & SidebarMenuLink ──────────────────────────────────────
// Two distinct primitives to keep types strict (no any / asChild complexity):
//   SidebarMenuButton → react-aria Button (action triggers, non-navigating)
//   SidebarMenuLink   → react-aria Link   (navigation items, renders as <a>)
//
// Both accept an optional `tooltip` shown only when the sidebar is collapsed
// to icons, using react-aria TooltipTrigger so screen readers hear the label.

const menuButtonVariants = cva(
  [
    'peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2',
    'text-left text-sm text-sidebar-foreground outline-none ring-sidebar-ring',
    'transition-[width,height,padding] duration-200',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
    'focus-visible:ring-2',
    'pressed:bg-sidebar-accent pressed:text-sidebar-accent-foreground',
    'disabled:pointer-events-none disabled:opacity-50',
    'data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground',
    'group-has-[[data-sidebar=menu-action]]/menu-item:pr-8',
    'group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-2',
    '[&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        default: '',
        outline:
          'bg-background shadow-[0_0_0_1px_var(--color-sidebar-border)] hover:shadow-[0_0_0_1px_var(--color-sidebar-accent)]',
      },
      size: {
        default: 'h-8 text-sm',
        sm: 'h-7 text-xs',
        lg: 'h-12 text-sm group-data-[collapsible=icon]:!p-0',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

const tooltipClass =
  'z-50 overflow-hidden rounded-md bg-neutral-950 px-2 py-1 text-xs text-white shadow-md';

interface MenuItemBaseProps extends VariantProps<typeof menuButtonVariants> {
  isActive?: boolean;
  tooltip?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

// ── Button variant (non-navigating actions) ──

type SidebarMenuButtonProps = MenuItemBaseProps &
  Omit<React.ComponentProps<typeof Button>, 'className' | 'children'>;

export const SidebarMenuButton = React.forwardRef<HTMLButtonElement, SidebarMenuButtonProps>(
  ({ isActive = false, tooltip, variant = 'default', size = 'default', className, children, ...props }, ref) => {
    const { state, isMobile } = useSidebar();

    const btn = (
      <Button
        ref={ref}
        data-sidebar="menu-button"
        data-active={isActive}
        className={cn(menuButtonVariants({ variant, size }), className)}
        {...props}
      >
        {children}
      </Button>
    );

    if (!tooltip) return btn;

    return (
      <TooltipTrigger isDisabled={state !== 'collapsed' || isMobile} delay={300}>
        {btn}
        <Tooltip placement="right" offset={8} className={tooltipClass}>
          {tooltip}
        </Tooltip>
      </TooltipTrigger>
    );
  },
);
SidebarMenuButton.displayName = 'SidebarMenuButton';

// ── Link variant (navigation items — renders as <a>, uses RouterProvider) ──

type SidebarMenuLinkProps = MenuItemBaseProps &
  Omit<React.ComponentProps<typeof Link>, 'className' | 'children'>;

export const SidebarMenuLink = React.forwardRef<HTMLAnchorElement, SidebarMenuLinkProps>(
  ({ isActive = false, tooltip, variant = 'default', size = 'default', className, children, ...props }, ref) => {
    const { state, isMobile } = useSidebar();

    const link = (
      <Link
        ref={ref}
        data-sidebar="menu-button"
        data-active={isActive}
        className={cn(menuButtonVariants({ variant, size }), className)}
        {...props}
      >
        {children}
      </Link>
    );

    if (!tooltip) return link;

    return (
      <TooltipTrigger isDisabled={state !== 'collapsed' || isMobile} delay={300}>
        {link}
        <Tooltip placement="right" offset={8} className={tooltipClass}>
          {tooltip}
        </Tooltip>
      </TooltipTrigger>
    );
  },
);
SidebarMenuLink.displayName = 'SidebarMenuLink';

// ─── SidebarMenuAction ────────────────────────────────────────────────────────

interface SidebarMenuActionProps extends React.ComponentProps<'button'> {
  showOnHover?: boolean;
}

export const SidebarMenuAction = React.forwardRef<HTMLButtonElement, SidebarMenuActionProps>(
  ({ className, showOnHover = false, ...props }, ref) => (
    <button
      ref={ref}
      data-sidebar="menu-action"
      className={cn(
        'absolute right-1 top-1.5 flex aspect-square w-5 items-center justify-center rounded-md p-0',
        'text-sidebar-foreground outline-none ring-sidebar-ring transition-transform',
        'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2',
        'peer-hover/menu-button:text-sidebar-accent-foreground',
        '[&>svg]:size-4 [&>svg]:shrink-0',
        'after:absolute after:-inset-2 after:md:hidden',
        'peer-data-[size=sm]/menu-button:top-1 peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5',
        'group-data-[collapsible=icon]:hidden',
        showOnHover && [
          'md:opacity-0',
          'group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100',
          'data-[state=open]:opacity-100',
          'peer-data-[active=true]/menu-button:text-sidebar-accent-foreground',
        ],
        className,
      )}
      {...props}
    />
  ),
);
SidebarMenuAction.displayName = 'SidebarMenuAction';

// ─── SidebarMenuBadge ─────────────────────────────────────────────────────────

export const SidebarMenuBadge = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-sidebar="menu-badge"
      className={cn(
        'pointer-events-none absolute right-1 flex h-5 min-w-5 select-none items-center',
        'justify-center rounded-md px-1 text-xs font-medium tabular-nums text-sidebar-foreground',
        'peer-hover/menu-button:text-sidebar-accent-foreground',
        'peer-data-[active=true]/menu-button:text-sidebar-accent-foreground',
        'peer-data-[size=sm]/menu-button:top-1 peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5',
        'group-data-[collapsible=icon]:hidden',
        className,
      )}
      {...props}
    />
  ),
);
SidebarMenuBadge.displayName = 'SidebarMenuBadge';

// ─── SidebarMenuSkeleton ──────────────────────────────────────────────────────

interface SidebarMenuSkeletonProps extends React.ComponentProps<'div'> {
  showIcon?: boolean;
}

export const SidebarMenuSkeleton = React.forwardRef<HTMLDivElement, SidebarMenuSkeletonProps>(
  ({ className, showIcon = false, ...props }, ref) => (
    <div
      ref={ref}
      data-sidebar="menu-skeleton"
      className={cn('flex h-8 items-center gap-2 rounded-md px-2', className)}
      {...props}
    >
      {showIcon && <div className="size-4 animate-pulse rounded-md bg-sidebar-accent" />}
      <div className="h-4 w-[70%] animate-pulse rounded-md bg-sidebar-accent" />
    </div>
  ),
);
SidebarMenuSkeleton.displayName = 'SidebarMenuSkeleton';

// ─── SidebarMenuSub ───────────────────────────────────────────────────────────

export const SidebarMenuSub = React.forwardRef<HTMLUListElement, React.ComponentProps<'ul'>>(
  ({ className, ...props }, ref) => (
    <ul
      ref={ref}
      data-sidebar="menu-sub"
      className={cn(
        'mx-3.5 flex min-w-0 translate-x-px flex-col gap-1',
        'border-l border-sidebar-border px-2.5 py-0.5',
        'group-data-[collapsible=icon]:hidden',
        className,
      )}
      {...props}
    />
  ),
);
SidebarMenuSub.displayName = 'SidebarMenuSub';

// ─── SidebarMenuSubItem ───────────────────────────────────────────────────────

export const SidebarMenuSubItem = React.forwardRef<HTMLLIElement, React.ComponentProps<'li'>>(
  (props, ref) => <li ref={ref} {...props} />,
);
SidebarMenuSubItem.displayName = 'SidebarMenuSubItem';

// ─── SidebarMenuSubButton ─────────────────────────────────────────────────────

interface SidebarMenuSubButtonProps extends React.ComponentProps<'a'> {
  size?: 'sm' | 'md';
  isActive?: boolean;
}

export const SidebarMenuSubButton = React.forwardRef<HTMLAnchorElement, SidebarMenuSubButtonProps>(
  ({ size = 'md', isActive, className, ...props }, ref) => (
    <a
      ref={ref}
      data-sidebar="menu-sub-button"
      data-size={size}
      data-active={isActive}
      className={cn(
        'flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2',
        'text-sidebar-foreground outline-none ring-sidebar-ring',
        'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        'focus-visible:ring-2 active:bg-sidebar-accent',
        'disabled:pointer-events-none disabled:opacity-50',
        '[&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
        'data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground',
        size === 'sm' ? 'text-xs' : 'text-sm',
        'group-data-[collapsible=icon]:hidden',
        className,
      )}
      {...props}
    />
  ),
);
SidebarMenuSubButton.displayName = 'SidebarMenuSubButton';

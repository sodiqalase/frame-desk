// AppSidebar — persistent left nav for the FrameDesk shell.
// Visual style: white background, blue active state, muted inactive items.

import { useParams, useLocation } from 'react-router';
import { LayoutGrid } from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuLink,
  SidebarRail,
  SidebarSeparator,
} from '@/design-system/components/sidebar/sidebar';
import { paths } from '@/app/routes/paths';
import { DEFAULT_WORKSPACE_ID } from '@/app/routes/paths';
import { cn } from '@/shared/lib/cn';
import { WorkspaceSwitcher } from './workspace-switcher';

// ─── Nav items ────────────────────────────────────────────────────────────────

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  disabled?: boolean;
}

const buildNavItems = (workspaceId: string): NavItem[] => [
  {
    title: 'Content',
    href: paths.content.list(workspaceId),
    icon: LayoutGrid,
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export const AppSidebar = () => {
  // useParams for workspace ID — synchronous with route, no lag.
  const { workspaceId = DEFAULT_WORKSPACE_ID } = useParams<{ workspaceId: string }>();
  // useLocation for active-state highlighting — purely visual, lag is imperceptible.
  const { pathname } = useLocation();

  const navItems = buildNavItems(workspaceId);

  return (
    <Sidebar collapsible="icon">
      {/* ── Header: logo + workspace switcher ─────────────────── */}
      <SidebarHeader>
        {/* Logo row */}
        <div className="flex items-center gap-2 px-2 py-1">
          <div
            aria-hidden="true"
            className="flex size-6 shrink-0 items-center justify-center rounded bg-neutral-950 text-xs font-bold text-sidebar-primary-foreground"
          >
            F
          </div>
          <span className="text-sm font-semibold tracking-tight text-sidebar-foreground group-data-[collapsible=icon]:hidden">
            FrameDesk
          </span>
        </div>

        <SidebarSeparator />

        {/* WorkspaceSwitcher reads params internally — no prop needed */}
        <WorkspaceSwitcher />
      </SidebarHeader>

      {/* ── Content: main nav ─────────────────────────────────── */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                !item.disabled &&
                item.href !== '#' &&
                (pathname === item.href || pathname.startsWith(item.href));

              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuLink
                    href={item.href}
                    isActive={isActive}
                    tooltip={item.title}
                    isDisabled={item.disabled}
                    className={cn(item.disabled && 'cursor-not-allowed opacity-50')}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon aria-hidden="true" />
                    <span>{item.title}</span>
                  </SidebarMenuLink>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
};

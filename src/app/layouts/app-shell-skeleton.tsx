// AppShellSkeleton — pulse-animated placeholder that mirrors the exact
// visual structure of AppShell + AppSidebar.
//
// Shown in two situations:
//   1. Boot sequence: app loads at "/" while workspaces + permissions are fetched.
//   2. Workspace switch: AppShell fetches permissions for the new workspace after
//      clearStore() empties the cache.
//
// Uses plain flex divs (not SidebarProvider) so it carries zero interactive
// overhead. Dimensions are taken verbatim from app-shell.tsx + app-sidebar.tsx.
//
// Mobile adjustments:
//   • Sidebar is hidden (matches md:block on the real sidebar).
//   • TopBar hides the breadcrumb divider (matches hidden sm:block).
//   • TopBar shows only trigger + right controls.

const SkeletonPulse = ({ className }: { className: string }) => (
  <div aria-hidden="true" className={`animate-pulse rounded bg-neutral-100 ${className}`} />
);

// ─── Sidebar skeleton — hidden on mobile ─────────────────────────────────────

const SidebarSkeleton = () => (
  <aside className="hidden h-full w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
    {/* ── Header: logo + separator + workspace switcher ── */}
    <div className="flex flex-col gap-0 p-2">
      {/* Logo row */}
      <div className="flex items-center gap-2 px-2 py-1">
        <SkeletonPulse className="size-6 shrink-0 rounded-md bg-neutral-200" />
        <SkeletonPulse className="h-3.5 w-20" />
      </div>

      {/* Separator */}
      <div aria-hidden="true" className="my-2 h-px bg-sidebar-border" />

      {/* Workspace switcher */}
      <div className="flex items-center gap-2 rounded-md p-2">
        <SkeletonPulse className="size-7 shrink-0 rounded-md bg-neutral-200" />
        <div className="flex flex-1 flex-col gap-1">
          <SkeletonPulse className="h-3 w-24" />
          <SkeletonPulse className="h-2.5 w-16" />
        </div>
        <SkeletonPulse className="size-4 shrink-0" />
      </div>
    </div>

    {/* ── Nav items ── */}
    <div className="flex flex-col gap-1 px-3 pt-1">
      {/* Content nav item — active-looking tint */}
      <div className="flex items-center gap-2 rounded-md bg-nav-active-bg px-2 py-2">
        <SkeletonPulse className="size-4 shrink-0 bg-neutral-200" />
        <SkeletonPulse className="h-3.5 w-14" />
      </div>
    </div>
  </aside>
);

// ─── TopBar skeleton ──────────────────────────────────────────────────────────

const TopBarSkeleton = () => (
  <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-4">
    {/* Sidebar trigger */}
    <SkeletonPulse className="size-7 rounded-md" />

    {/* Divider + breadcrumb — hidden on mobile */}
    <div aria-hidden="true" className="hidden h-5 w-px bg-border sm:block" />
    <div className="hidden flex-1 items-center gap-2 sm:flex" aria-hidden="true">
      <SkeletonPulse className="h-3.5 w-20" />
      <span className="text-xs text-muted">/</span>
      <SkeletonPulse className="h-3.5 w-24" />
      <span className="text-xs text-muted">/</span>
      <SkeletonPulse className="h-3.5 w-16" />
    </div>

    {/* Spacer on mobile so right controls stay right-aligned */}
    <div className="flex-1 sm:hidden" aria-hidden="true" />

    {/* Right: scenario · role pill · avatar */}
    <div className="flex items-center gap-2">
      <SkeletonPulse className="size-8 rounded-md" />
      <SkeletonPulse className="h-7 w-24 rounded-full" />
      <SkeletonPulse className="size-8 rounded-full" />
    </div>
  </div>
);

// ─── Content area skeleton ────────────────────────────────────────────────────
// Generic pulsating block — page-agnostic so it stays valid regardless of
// which page is loaded (content list, settings, analytics, etc.).

const ContentAreaSkeleton = () => (
  <div className="flex-1 animate-pulse bg-neutral-100" aria-hidden="true" />
);

// ─── AppShellSkeleton ─────────────────────────────────────────────────────────

export const AppShellSkeleton = () => (
  <div
    className="flex h-screen w-full overflow-hidden bg-surface-inset"
    aria-busy="true"
    aria-label="Loading FrameDesk…"
    role="status"
  >
    <span className="sr-only">Loading FrameDesk…</span>

    <SidebarSkeleton />

    {/* Main area */}
    <div className="flex flex-1 flex-col overflow-hidden">
      <TopBarSkeleton />
      <ContentAreaSkeleton />
    </div>
  </div>
);

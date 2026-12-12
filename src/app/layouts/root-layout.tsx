import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { RouterProvider as AriaRouterProvider } from 'react-aria-components';
import { Toaster } from 'sonner';

// Outermost layout wrapper for all authenticated routes.
// Responsibilities:
//   1. Skip link — allows keyboard users to jump past navigation
//   2. document.title reset on each navigation
//   3. react-aria RouterProvider — lets Link components from react-aria-components
//      use React Router for client-side navigation (href props, back/forward)
export const RootLayout = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'FrameDesk';
  }, [pathname]);

  return (
    <AriaRouterProvider navigate={(...args) => { void navigate(...args); }}>
      <>
        {/* Skip link — only visible on focus; targets <main id="main-content"> */}
        <a
          href="#main-content"
          className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-md focus-visible:bg-white focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          Skip to main content
        </a>
        <Outlet />
        {/* Sonner toast portal — rendered at root so toasts appear above all overlays */}
        <Toaster
          position="top-center"
          toastOptions={{
            classNames: {
              toast: 'font-sans text-sm',
              error: 'border-error-surface',
            },
          }}
        />
      </>
    </AriaRouterProvider>
  );
};

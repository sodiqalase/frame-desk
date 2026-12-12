import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { RouterProvider as AriaRouterProvider } from 'react-aria-components'
import { Toaster } from 'sonner'

import { APP_NAME } from '@/shared/constants'

export const RootLayout = () => {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = APP_NAME
  }, [pathname])

  return (
    <AriaRouterProvider
      navigate={(...args) => {
        void navigate(...args)
      }}
    >
      <>
        <a
          href="#main-content"
          className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-50 focus-visible:rounded-md focus-visible:bg-white focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          Skip to main content
        </a>
        <Outlet />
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
  )
}

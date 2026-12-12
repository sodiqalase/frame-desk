import { AlertCircle, RefreshCw } from 'lucide-react'

import { PageLoader } from '@/design-system/components/page-loader/page-loader'
import { APP_NAME } from '@/shared/constants'

import { useWorkspaceSetup } from './use-workspace-setup'

const BootErrorScreen = ({ onRetry }: { onRetry: () => void }) => (
  <div
    role="alert"
    className="flex h-screen flex-col items-center justify-center gap-6 bg-surface-inset"
  >
    <div className="flex size-14 items-center justify-center rounded-full bg-error-surface">
      <AlertCircle className="size-7 text-error" aria-hidden="true" />
    </div>

    <div className="text-center">
      <h1 className="text-base font-semibold text-heading">Failed to load {APP_NAME}</h1>
      <p className="mt-1.5 max-w-xs text-sm text-muted">
        Could not reach the workspace data. Check your connection and try again.
      </p>
    </div>

    <button
      onClick={onRetry}
      className="flex items-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      <RefreshCw className="size-4" aria-hidden="true" />
      Try again
    </button>
  </div>
)

export const WorkspaceSetup = () => {
  const { isError } = useWorkspaceSetup()

  if (isError) {
    return (
      <BootErrorScreen
        onRetry={() => {
          window.location.reload()
        }}
      />
    )
  }

  return <PageLoader />
}

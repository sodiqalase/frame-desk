// PermissionRevokedBanner — Scenario B.
// Shown when the server returns PERMISSION_DENIED on a publish/unpublish/edit
// attempt, indicating the user's permissions have changed since the page loaded.

import { ShieldAlert, X } from 'lucide-react';
import { Button } from 'react-aria-components';

interface PermissionRevokedBannerProps {
  onDismiss: () => void;
}

export const PermissionRevokedBanner = ({ onDismiss }: PermissionRevokedBannerProps) => (
  <div
    role="alert"
    aria-live="assertive"
    className="flex items-start gap-3 rounded-md border border-error/30 bg-error/5 px-4 py-3"
  >
    <ShieldAlert
      className="mt-0.5 size-4 shrink-0 text-error"
      aria-hidden="true"
    />

    <div className="flex-1 text-sm">
      <p className="font-medium text-error">Your permissions have changed</p>
      <p className="mt-0.5 text-xs text-muted">
        One or more actions were rejected by the server. Your access level may
        have been updated. Contact your workspace admin if this is unexpected.
      </p>
    </div>

    <Button
      onPress={onDismiss}
      aria-label="Dismiss permission notice"
      className="shrink-0 rounded p-0.5 text-muted outline-none hover:text-body focus-visible:ring-2 focus-visible:ring-primary"
    >
      <X className="size-4" aria-hidden="true" />
    </Button>
  </div>
);

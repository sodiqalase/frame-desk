import { ShieldAlert, X } from 'lucide-react';
import { Button } from 'react-aria-components';

import type { PermissionRevokedBannerProps } from './types';

const content = {
  'permission-denied': {
    heading: 'Your permissions have changed',
    body: 'One or more actions were rejected by the server. Your access level may have been updated. Contact your workspace admin if this is unexpected.',
  },
  'forbidden': {
    heading: 'Access denied — your role has been updated',
    body: 'This action was rejected and your workspace access has been updated to Viewer. Use the Role switcher in the top bar to restore your previous access.',
  },
} as const;

export const PermissionRevokedBanner = ({ variant, onDismiss }: PermissionRevokedBannerProps) => {
  const { heading, body } = content[variant];

  return (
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
        <p className="font-medium text-error">{heading}</p>
        <p className="mt-0.5 text-xs text-muted">{body}</p>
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
};

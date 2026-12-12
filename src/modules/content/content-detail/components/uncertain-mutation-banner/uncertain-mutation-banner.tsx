// UncertainMutationBanner — Scenario C.
// Shown when a publish request times out before the client receives a response.
// The server may have processed the request successfully or may not have — the
// final state is unknown until the user explicitly re-checks.

import { Clock, RefreshCw } from 'lucide-react';
import { Button } from 'react-aria-components';

interface UncertainMutationBannerProps {
  /** Called when the user clicks "Re-check status". */
  onRecheck: () => void;
  isRechecking?: boolean;
}

export const UncertainMutationBanner = ({
  onRecheck,
  isRechecking = false,
}: UncertainMutationBannerProps) => (
  <div
    role="status"
    aria-live="polite"
    className="flex items-start gap-3 rounded-md border border-warning/40 bg-warning/5 px-4 py-3"
  >
    <Clock
      className="mt-0.5 size-4 shrink-0 text-warning"
      aria-hidden="true"
    />

    <div className="flex-1 text-sm">
      <p className="font-medium text-warning-dark">Status unknown</p>
      <p className="mt-0.5 text-xs text-muted">
        The publish request timed out before a response was received. The
        content's actual status may have changed on the server.
      </p>
    </div>

    <Button
      onPress={onRecheck}
      isDisabled={isRechecking}
      aria-label="Re-check publish status"
      className="flex shrink-0 items-center gap-1.5 rounded-md border border-warning/40 bg-surface px-3 py-1.5 text-xs font-medium text-warning-dark outline-none hover:bg-warning/5 focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
    >
      <RefreshCw
        className={`size-3 ${isRechecking ? 'animate-spin' : ''}`}
        aria-hidden="true"
      />
      {isRechecking ? 'Checking…' : 'Re-check status'}
    </Button>
  </div>
);

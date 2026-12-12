// ProcessingStatusBanner — Scenario D.
// Shown when processingStatus is PROCESSING, indicating the content is not yet
// ready to publish. The Publish button is also aria-disabled in this state.

import { Loader2 } from 'lucide-react';

export const ProcessingStatusBanner = () => (
  <div
    role="status"
    aria-live="polite"
    className="flex items-start gap-3 rounded-md border border-warning/40 bg-warning/5 px-4 py-3"
  >
    <Loader2
      className="mt-0.5 size-4 shrink-0 animate-spin text-warning"
      aria-hidden="true"
    />
    <p className="text-sm text-warning-dark">
      <span className="font-medium">Content is processing.</span>{' '}
      Publishing will be available once processing is complete.
    </p>
  </div>
);

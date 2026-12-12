// RowActionsSheet — mobile bottom sheet that appears when a card is tapped.
//
// Shows "Actions" header + close button + action items.
// Matches screenshot: bordered rounded-square close button, divider, action list.

import { Eye } from 'lucide-react';
import { Button } from 'react-aria-components';

import {
  SheetBody,
  SheetContent,
  SheetOverlay,
  SheetRoot,
} from '@/design-system/components/sheet/sheet';
import type { ContentItem } from '@/modules/content/shared/types';

export interface RowActionsSheetProps {
  item: ContentItem;
  onViewDetails: (item: ContentItem) => void;
  onClose: () => void;
}

export const RowActionsSheet = ({ item, onViewDetails, onClose }: RowActionsSheetProps) => (
  <SheetRoot isOpen onOpenChange={(open) => { if (!open) onClose(); }} isDismissable>
    <SheetOverlay />
    <SheetContent side="bottom" aria-label={`Actions for ${item.title}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 pb-3 pt-5">
        <span className="text-base font-semibold text-heading">Actions</span>
        <Button
          slot="close"
          aria-label="Close actions"
          className="flex size-8 items-center justify-center rounded-lg border border-border text-muted outline-none hover:bg-surface-inset focus-visible:ring-2 focus-visible:ring-primary"
        >
          ✕
        </Button>
      </div>

      {/* Divider */}
      <div className="border-t border-border" />

      {/* Actions */}
      <SheetBody className="px-0 py-2">
        <button
          type="button"
          onClick={() => {
            onClose();
            onViewDetails(item);
          }}
          className="flex w-full items-center gap-3 px-5 py-3.5 text-sm text-body transition-colors hover:bg-sidebar-accent focus-visible:bg-sidebar-accent focus-visible:outline-none"
        >
          <Eye className="size-4 text-muted" aria-hidden="true" />
          View details
        </button>
      </SheetBody>
    </SheetContent>
  </SheetRoot>
);

// Prototype factory for ContentItem.
// Use createContentItem() in tests — override only what the test cares about.

import {
  contentType,
  processingStatus,
  publicationStatus,
  visibility,
} from '@/modules/content/shared';
import type { ContentItem } from '@/modules/content/shared';
import { WORKSPACE_ALPHA_ID } from '@/shared/constants';

const contentItemPrototype: ContentItem = {
  id: 'alpha-1',
  workspaceId: WORKSPACE_ALPHA_ID,
  title: 'The Rise of Streaming: A Deep Dive',
  thumbnailUrl: null,
  mediaUrl: null,
  contentType: contentType.Video,
  publicationStatus: publicationStatus.Published,
  visibility: visibility.Public,
  processingStatus: processingStatus.Idle,
  lastUpdatedAt: '2026-11-01T10:00:00Z',
};

export const createContentItem = (overrides: Partial<ContentItem> = {}): ContentItem => ({
  ...contentItemPrototype,
  ...overrides,
});

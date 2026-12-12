// Workspace and Permissions have moved to src/shared/types.ts.
// Import them from @/shared/types wherever needed.

import type {
  ContentType,
  ProcessingStatus,
  PublicationStatus,
  Visibility,
} from './constants';

export interface ContentItem {
  id: string;
  workspaceId: string;
  title: string;
  thumbnailUrl: string | null;
  /** Full-size media URL — set for VIDEO items; null for all other types. */
  mediaUrl: string | null;
  contentType: ContentType;
  publicationStatus: PublicationStatus;
  visibility: Visibility;
  processingStatus: ProcessingStatus;
  lastUpdatedAt: string; // ISO 8601
}

export interface ContentConnection {
  items: ContentItem[];
  totalCount: number;
  hasNextPage: boolean;
  endCursor: string | null;
}

export interface MutationResult {
  success: boolean;
  content: ContentItem | null;
  errorCode: string | null;
  errorMessage: string | null;
}

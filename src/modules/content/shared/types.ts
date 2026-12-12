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
  mediaUrl: string | null;
  contentType: ContentType;
  publicationStatus: PublicationStatus;
  visibility: Visibility;
  processingStatus: ProcessingStatus;
  lastUpdatedAt: string;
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

export const contentType = {
  Video: 'VIDEO',
  Article: 'ARTICLE',
  Podcast: 'PODCAST',
  Image: 'IMAGE',
} as const;
export type ContentType = (typeof contentType)[keyof typeof contentType];

export const publicationStatus = {
  Draft: 'DRAFT',
  Published: 'PUBLISHED',
  Scheduled: 'SCHEDULED',
  Archived: 'ARCHIVED',
} as const;
export type PublicationStatus = (typeof publicationStatus)[keyof typeof publicationStatus];

export const visibility = {
  Public: 'PUBLIC',
  Private: 'PRIVATE',
  Unlisted: 'UNLISTED',
} as const;
export type Visibility = (typeof visibility)[keyof typeof visibility];

export const processingStatus = {
  Idle: 'IDLE',
  Pending: 'PENDING',
  Processing: 'PROCESSING',
  Ready: 'READY',
  Failed: 'FAILED',
} as const;
export type ProcessingStatus = (typeof processingStatus)[keyof typeof processingStatus];

export const errorCode = {
  PermissionDenied: 'PERMISSION_DENIED',
  Forbidden: 'FORBIDDEN',
  ContentNotReady: 'CONTENT_NOT_READY',
  NotFound: 'NOT_FOUND',
} as const;
export type ErrorCode = (typeof errorCode)[keyof typeof errorCode];

export const CONTENT_PAGE_SIZE = 10;

export const UNKNOWN_ERROR_CODE    = 'UNKNOWN';
export const UNKNOWN_ERROR_MESSAGE = 'Unknown error';

export const contentTypeLabels: Record<ContentType, string> = {
  [contentType.Video]:   'Video',
  [contentType.Article]: 'Article',
  [contentType.Podcast]: 'Podcast',
  [contentType.Image]:   'Image',
};

export const publicationStatusLabels: Record<PublicationStatus, string> = {
  [publicationStatus.Published]: 'Published',
  [publicationStatus.Draft]:     'Draft',
  [publicationStatus.Scheduled]: 'Scheduled',
  [publicationStatus.Archived]:  'Archived',
};

export const visibilityLabels: Record<Visibility, string> = {
  [visibility.Public]:   'Public',
  [visibility.Private]:  'Private',
  [visibility.Unlisted]: 'Unlisted',
};

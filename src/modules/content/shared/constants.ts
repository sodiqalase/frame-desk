// TypeScript mirrors of the GraphQL enums.
// Use `as const` objects + derived union types — never TS enums.
// See typescript.mdc for the convention.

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

// Role lives in src/shared/constants.ts — imported from there wherever needed.

// Error codes returned by mutations.
export const errorCode = {
  PermissionDenied: 'PERMISSION_DENIED',
  // Server-side authorization failure — the user's role does not grant the
  // requested action. Distinct from PermissionDenied (which is a scenario flag).
  Forbidden: 'FORBIDDEN',
  ContentNotReady: 'CONTENT_NOT_READY',
  NotFound: 'NOT_FOUND',
} as const;
export type ErrorCode = (typeof errorCode)[keyof typeof errorCode];

// Page size for content list queries. Defined here so hooks and mocks stay in sync.
// 10 gives 3 pages on the 30-item mock data set — enough to exercise pagination.
export const CONTENT_PAGE_SIZE = 10;

// Deterministic seed data for the GraphQL mock layer (T2).
// Arrays are never mutated at runtime; mutation handlers return modified copies.

import { contentType, errorCode, processingStatus, publicationStatus, visibility } from './constants';
import type { ContentItem, MutationResult } from './types';
import { WORKSPACE_ALPHA_ID, WORKSPACE_BETA_ID } from '@/shared/constants';
import type { Role } from '@/shared/constants';
import type { Permissions, Workspace } from '@/shared/types';
import { derivePermissions } from '@/shared/utils/derive-permissions';

// ─── Workspaces ───────────────────────────────────────────────────────────────
// WORKSPACE_ALPHA_ID and WORKSPACE_BETA_ID live in @/shared/constants.

export const workspaceAlpha: Workspace = {
  id: WORKSPACE_ALPHA_ID,
  name: 'Alpha Media',
  slug: WORKSPACE_ALPHA_ID,
};

export const workspaceBeta: Workspace = {
  id: WORKSPACE_BETA_ID,
  name: 'Beta Studios',
  slug: WORKSPACE_BETA_ID,
};

export const workspaces: Workspace[] = [workspaceAlpha, workspaceBeta];

// ─── Permissions ──────────────────────────────────────────────────────────────
// Delegates to the shared derivePermissions util — single source of truth.
// Kept as a named export so the GraphQL mock layer's import path is unchanged.
export const buildPermissions = (workspaceId: string, userRole: Role): Permissions =>
  derivePermissions(workspaceId, userRole);

// ─── Seeded content — Alpha Media ─────────────────────────────────────────────
// 20 items covering every content type, status, visibility and processing state.
// alpha-7 is PROCESSING → used for Scenario D (processing guard).

export const alphaItems: ContentItem[] = [
  {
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
  },
  {
    id: 'alpha-2',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Year-End Financial Review 2025',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Article,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Private,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-03T08:30:00Z',
  },
  {
    id: 'alpha-3',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Tech Talk Episode 42',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Podcast,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-05T14:00:00Z',
  },
  {
    id: 'alpha-4',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Behind the Scenes: Studio Tour',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Image,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-07T09:15:00Z',
  },
  {
    id: 'alpha-5',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Breaking News: Market Analysis',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Scheduled,
    visibility: visibility.Public,
    processingStatus: processingStatus.Pending,
    lastUpdatedAt: '2026-11-09T11:45:00Z',
  },
  {
    id: 'alpha-6',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Editorial Guidelines Update',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Article,
    publicationStatus: publicationStatus.Archived,
    visibility: visibility.Private,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-10-20T16:00:00Z',
  },
  {
    id: 'alpha-7',
    workspaceId: WORKSPACE_ALPHA_ID,
    // PROCESSING → Scenario D (processing guard prevents publish).
    title: 'Exclusive Interview: CEO Roundtable',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Unlisted,
    processingStatus: processingStatus.Processing,
    lastUpdatedAt: '2026-11-11T13:20:00Z',
  },
  {
    id: 'alpha-8',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Weekly Digest: Industry News',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Article,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-12T07:00:00Z',
  },
  {
    id: 'alpha-9',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Morning Show Highlights',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Ready,
    lastUpdatedAt: '2026-11-13T06:30:00Z',
  },
  {
    id: 'alpha-10',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Product Launch Recap',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Image,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-14T15:00:00Z',
  },
  {
    id: 'alpha-11',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Monthly Podcast Series: Episode 7',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Podcast,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Private,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-15T10:00:00Z',
  },
  {
    id: 'alpha-12',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Live Event Coverage: Summit 2025',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Archived,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-10-30T20:00:00Z',
  },
  {
    id: 'alpha-13',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Deep Dive: AI in Journalism',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Article,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Unlisted,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-16T09:00:00Z',
  },
  {
    id: 'alpha-14',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Raw Footage: Desert Expedition',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Public,
    processingStatus: processingStatus.Failed,
    lastUpdatedAt: '2026-11-16T14:30:00Z',
  },
  {
    id: 'alpha-15',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'The Founders Podcast: Episode 15',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Podcast,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-17T08:00:00Z',
  },
  {
    id: 'alpha-16',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Infographic: Social Media Trends 2026',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Image,
    publicationStatus: publicationStatus.Scheduled,
    visibility: visibility.Unlisted,
    processingStatus: processingStatus.Pending,
    lastUpdatedAt: '2026-11-17T11:00:00Z',
  },
  {
    id: 'alpha-17',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Opinion: The Case for Slow Journalism',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Article,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-18T10:00:00Z',
  },
  {
    id: 'alpha-18',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Retrospective: Five Years of Alpha Media',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Private,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-18T16:00:00Z',
  },
  {
    id: 'alpha-19',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Archive: Iconic Broadcasts Collection',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Podcast,
    publicationStatus: publicationStatus.Archived,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-10-10T12:00:00Z',
  },
  {
    id: 'alpha-20',
    workspaceId: WORKSPACE_ALPHA_ID,
    title: 'Gallery: Award Night 2026',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Image,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Ready,
    lastUpdatedAt: '2026-11-19T20:00:00Z',
  },
];

// ─── Seeded content — Beta Studios ────────────────────────────────────────────
// 20 items — completely different IDs and titles from alpha.
// beta-7 is PROCESSING → used for Scenario D in the beta workspace.

export const betaItems: ContentItem[] = [
  {
    id: 'beta-1',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Sports Roundup: Championship Edition',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-01T12:00:00Z',
  },
  {
    id: 'beta-2',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Investigative Report: Data Privacy',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Article,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Private,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-02T09:00:00Z',
  },
  {
    id: 'beta-3',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Culture Cast: Weekly Roundup',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Podcast,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-04T14:00:00Z',
  },
  {
    id: 'beta-4',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Photo Essay: City Life 2025',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Image,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-06T11:00:00Z',
  },
  {
    id: 'beta-5',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Documentary: The Digital Age',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Scheduled,
    visibility: visibility.Public,
    processingStatus: processingStatus.Pending,
    lastUpdatedAt: '2026-11-08T10:30:00Z',
  },
  {
    id: 'beta-6',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Opinion Piece: Future of Media',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Article,
    publicationStatus: publicationStatus.Archived,
    visibility: visibility.Private,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-10-22T16:00:00Z',
  },
  {
    id: 'beta-7',
    workspaceId: WORKSPACE_BETA_ID,
    // PROCESSING → Scenario D (processing guard prevents publish).
    title: 'Behind the Mic: Podcast Special',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Podcast,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Unlisted,
    processingStatus: processingStatus.Processing,
    lastUpdatedAt: '2026-11-11T14:00:00Z',
  },
  {
    id: 'beta-8',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Visual Story: Mountains of Data',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Image,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-12T08:00:00Z',
  },
  {
    id: 'beta-9',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Evening Report: Global Economy',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Ready,
    lastUpdatedAt: '2026-11-13T18:00:00Z',
  },
  {
    id: 'beta-10',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Feature: Next-Gen Newsrooms',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Article,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-14T11:00:00Z',
  },
  {
    id: 'beta-11',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Voices of Change: Panel Discussion',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Podcast,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Private,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-15T09:00:00Z',
  },
  {
    id: 'beta-12',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Year in Review: 2025 Highlights',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Archived,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-10-31T20:00:00Z',
  },
  {
    id: 'beta-13',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Explainer: How Algorithms Shape News',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-16T10:00:00Z',
  },
  {
    id: 'beta-14',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Long Read: Climate and the Media',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Article,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Unlisted,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-16T13:00:00Z',
  },
  {
    id: 'beta-15',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Archive Photo Set: Stadium Opening',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Image,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Private,
    processingStatus: processingStatus.Failed,
    lastUpdatedAt: '2026-11-17T07:30:00Z',
  },
  {
    id: 'beta-16',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'The Tech Beat: Episode 29',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Podcast,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-17T12:00:00Z',
  },
  {
    id: 'beta-17',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Highlight Reel: League Finals',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Video,
    publicationStatus: publicationStatus.Archived,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-10-14T19:00:00Z',
  },
  {
    id: 'beta-18',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Draft: Rebuilding Trust in the Press',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Article,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Public,
    processingStatus: processingStatus.Pending,
    lastUpdatedAt: '2026-11-18T09:00:00Z',
  },
  {
    id: 'beta-19',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Street Photography: Voices of the City',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Image,
    publicationStatus: publicationStatus.Published,
    visibility: visibility.Public,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-19T10:00:00Z',
  },
  {
    id: 'beta-20',
    workspaceId: WORKSPACE_BETA_ID,
    title: 'Pilot Episode: The Daily Brief',
    thumbnailUrl: null,
    mediaUrl: null,
    contentType: contentType.Podcast,
    publicationStatus: publicationStatus.Draft,
    visibility: visibility.Unlisted,
    processingStatus: processingStatus.Idle,
    lastUpdatedAt: '2026-11-19T15:00:00Z',
  },
];

// ─── Media assets ────────────────────────────────────────────────────────────
// Short public-domain sample clips from samplelib.com (verified reachable).
// 5 s ≈ 2.8 MB · 10 s ≈ 5.5 MB — small enough for a demo app.
// Alternated so adjacent video items feel visually distinct.
const VIDEO_URLS: readonly string[] = [
  'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
  'https://samplelib.com/lib/preview/mp4/sample-10s.mp4',
  'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
  'https://samplelib.com/lib/preview/mp4/sample-10s.mp4',
  'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
];

// Assign thumbnails + media to every hand-written item.
// picsum.photos seed-based URLs are deterministic — the same seed always
// returns the same photo. 400×225 (16:9) works for both the table thumbnail
// (cropped square via object-cover) and the detail preview (full-width).
let _videoIdx = 0;
for (const item of [...alphaItems, ...betaItems]) {
  item.thumbnailUrl = `https://picsum.photos/seed/${item.id}/400/225`;
  if (item.contentType === contentType.Video) {
    item.mediaUrl = VIDEO_URLS[_videoIdx % VIDEO_URLS.length] ?? null;
    _videoIdx++;
  } else {
    item.mediaUrl = null;
  }
}

// ─── Generated items (pagination filler) ─────────────────────────────────────
// Alpha items 21–30 and Beta items 21–30 bring each workspace to 30 items,
// giving 3 pages at the default page size of 10.

const contentTypeValues:  ContentItem['contentType'][]       = ['VIDEO', 'ARTICLE', 'PODCAST', 'IMAGE'];
const statusValues:       ContentItem['publicationStatus'][] = ['DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED'];
const visibilityValues:   ContentItem['visibility'][]        = ['PUBLIC', 'PRIVATE', 'UNLISTED'];

const alphaGeneratedTitles = [
  'Short Film: Urban Perspectives',
  'Field Report: Climate Summit 2026',
  'Archive: Broadcast Legends',
  'Podcast Special: Innovation Hour',
  'Photo Story: Festival of Lights',
  'Analysis: Streaming Wars Update',
  'Live Debrief: Election Night',
  'Documentary Clip: Ocean Deep',
  'Newsletter: Weekly Tech Digest',
  'Preview: Autumn Season Schedule',
];

const betaGeneratedTitles = [
  'Match Preview: International Cup',
  'Column: Future of Sports Media',
  'Gallery: Championship Moments',
  'Audio Feature: Fan Voices',
  'Report: Transfer Window Review',
  'Clip: Post-Match Conference',
  'Long Read: Stadium Architecture',
  'Podcast: Tactics Breakdown',
  'Infographic: Global Fan Stats',
  'Archive: Historic Victories',
];

const makeItem = (
  workspaceId: string,
  prefix: string,
  index: number,
  title: string,
): ContentItem => {
  const id              = `${prefix}-${index}`;
  const ct              = contentTypeValues[index % contentTypeValues.length]!;
  const isVideo         = ct === 'VIDEO';
  return {
    id,
    workspaceId,
    title,
    thumbnailUrl:      `https://picsum.photos/seed/${id}/400/225`,
    mediaUrl:          isVideo
                         ? (VIDEO_URLS[_videoIdx++ % VIDEO_URLS.length] ?? null)
                         : null,
    contentType:       ct,
    publicationStatus: statusValues[index % statusValues.length]!,
    visibility:        visibilityValues[index % visibilityValues.length]!,
    processingStatus:  processingStatus.Idle,
    lastUpdatedAt:     new Date(Date.UTC(2026, 10, index)).toISOString(),
  };
};

alphaItems.push(
  ...alphaGeneratedTitles.map((title, i) =>
    makeItem(WORKSPACE_ALPHA_ID, 'alpha', 21 + i, title),
  ),
);

betaItems.push(
  ...betaGeneratedTitles.map((title, i) =>
    makeItem(WORKSPACE_BETA_ID, 'beta', 21 + i, title),
  ),
);

// ─── Lookup map ───────────────────────────────────────────────────────────────

export const workspaceItems: Readonly<Record<string, ContentItem[]>> = {
  [WORKSPACE_ALPHA_ID]: alphaItems,
  [WORKSPACE_BETA_ID]: betaItems,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns the content item for the given workspace and content ID, or null. */
export const findItem = (workspaceId: string, contentId: string): ContentItem | null =>
  workspaceItems[workspaceId]?.find((item) => item.id === contentId) ?? null;

/** Builds a successful MutationResult containing the given item. */
export const buildSuccessResult = (item: ContentItem): MutationResult => ({
  success: true,
  content: item,
  errorCode: null,
  errorMessage: null,
});

/** Builds a failed MutationResult with the given error code. */
export const buildErrorResult = (code: string, message: string): MutationResult => ({
  success: false,
  content: null,
  errorCode: code,
  errorMessage: message,
});

/** Permission-denied result — shared by all mutations that check scenario flags. */
export const permissionDeniedResult: MutationResult = buildErrorResult(
  errorCode.PermissionDenied,
  'You do not have permission to perform this action.',
);

/** Content-not-ready result — for Scenario D (processing guard). */
export const contentNotReadyResult: MutationResult = buildErrorResult(
  errorCode.ContentNotReady,
  'Content is still being processed and cannot be published.',
);

/** Forbidden result — backend authorization check failed (role lacks the required capability). */
export const forbiddenResult: MutationResult = buildErrorResult(
  errorCode.Forbidden,
  'You are not authorised to perform this action.',
);

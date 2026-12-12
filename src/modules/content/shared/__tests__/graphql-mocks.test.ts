// TypedDocumentNode gives result.data its shape without code generation.
// Inline type aliases are permitted in .ts test files (components.mdc restricts .tsx only).

import { ApolloClient, InMemoryCache, gql } from '@apollo/client';
import type { TypedDocumentNode } from '@apollo/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ContentItem } from '@/modules/content/shared';
import { role, WORKSPACE_ALPHA_ID, WORKSPACE_BETA_ID } from '@/shared/constants';
import type { Workspace } from '@/shared/types';
import {
  clearAllFlags,
  clearScenarioFlag,
  getMockRole,
  hasScenarioFlag,
  mockLink,
  operationName,
  scenarioFlag,
  setMockRole,
  setScenarioFlag,
} from '../graphql-mocks';

// ─── Response shapes ──────────────────────────────────────────────────────────

type GetWorkspacesData = { workspaces: Workspace[] };

type GetWorkspaceContentData = {
  workspaceContent: {
    items: ContentItem[];
    totalCount: number;
    hasNextPage: boolean;
  };
};

type GetWorkspaceContentVars = {
  workspaceId: string;
  search?: string;
  contentType?: string;
  publicationStatus?: string;
  visibility?: string;
};

type PublishContentData = {
  publishContent: {
    success: boolean;
    errorCode: string | null;
    content: { id: string; publicationStatus: string } | null;
  };
};

type PublishContentVars = { workspaceId: string; contentId: string };

// ─── GraphQL documents (typed) ────────────────────────────────────────────────

const GET_WORKSPACES: TypedDocumentNode<GetWorkspacesData, Record<string, never>> = gql`
  query GetWorkspaces {
    workspaces {
      id
      name
      slug
    }
  }
`;

const GET_WORKSPACE_CONTENT: TypedDocumentNode<
  GetWorkspaceContentData,
  GetWorkspaceContentVars
> = gql`
  query GetWorkspaceContent(
    $workspaceId: ID!
    $search: String
    $contentType: String
    $publicationStatus: String
    $visibility: String
  ) {
    workspaceContent(
      workspaceId: $workspaceId
      search: $search
      contentType: $contentType
      publicationStatus: $publicationStatus
      visibility: $visibility
    ) {
      items {
        id
        workspaceId
        title
        contentType
        publicationStatus
        visibility
        processingStatus
        lastUpdatedAt
      }
      totalCount
      hasNextPage
    }
  }
`;

const PUBLISH_CONTENT: TypedDocumentNode<PublishContentData, PublishContentVars> = gql`
  mutation PublishContent($workspaceId: ID!, $contentId: ID!) {
    publishContent(workspaceId: $workspaceId, contentId: $contentId) {
      success
      errorCode
      content {
        id
        publicationStatus
      }
    }
  }
`;

// ─── Helper ───────────────────────────────────────────────────────────────────

const makeClient = (): ApolloClient =>
  new ApolloClient({
    link: mockLink,
    cache: new InMemoryCache({
      typePolicies: { ContentItem: { keyFields: ['id', 'workspaceId'] } },
    }),
  });

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('graphql-mocks — scenario flag registry', () => {
  afterEach(() => {
    clearAllFlags();
  });

  it('setScenarioFlag marks a flag as active', () => {
    setScenarioFlag(scenarioFlag.PublishTimeout);
    expect(hasScenarioFlag(scenarioFlag.PublishTimeout)).toBe(true);
  });

  it('clearScenarioFlag removes a flag', () => {
    setScenarioFlag(scenarioFlag.PublishTimeout);
    clearScenarioFlag(scenarioFlag.PublishTimeout);
    expect(hasScenarioFlag(scenarioFlag.PublishTimeout)).toBe(false);
  });

  it('clearAllFlags removes every active flag', () => {
    setScenarioFlag(scenarioFlag.PublishTimeout);
    setScenarioFlag(scenarioFlag.PermissionRevoked);
    clearAllFlags();
    expect(hasScenarioFlag(scenarioFlag.PublishTimeout)).toBe(false);
    expect(hasScenarioFlag(scenarioFlag.PermissionRevoked)).toBe(false);
  });
});

describe('graphql-mocks — mock role registry', () => {
  afterEach(() => {
    setMockRole(role.Owner);
  });

  it('defaults to Owner', () => {
    expect(getMockRole()).toBe(role.Owner);
  });

  it('setMockRole updates the current role', () => {
    setMockRole(role.Editor);
    expect(getMockRole()).toBe(role.Editor);
  });
});

describe('graphql-mocks — workspaces query', () => {
  it('returns workspace-alpha and workspace-beta', async () => {
    const client = makeClient();
    const result = await client.query({ query: GET_WORKSPACES });
    if (!result.data) throw new Error('Query returned no data');
    expect(result.data.workspaces.map((w) => w.id)).toEqual([
      WORKSPACE_ALPHA_ID,
      WORKSPACE_BETA_ID,
    ]);
  });
});

describe('graphql-mocks — workspaceContent (AC1: workspace isolation)', () => {
  let client: ApolloClient;

  beforeEach(() => {
    client = makeClient();
  });

  // AC1: workspace-alpha returns 12 items all belonging to that workspace.
  it('returns 20 items for workspace-alpha, all with alpha- IDs', async () => {
    const result = await client.query({
      query: GET_WORKSPACE_CONTENT,
      variables: { workspaceId: WORKSPACE_ALPHA_ID },
    });
    if (!result.data) throw new Error('Query returned no data');

    expect(result.data.workspaceContent.items).toHaveLength(20);
    result.data.workspaceContent.items.forEach((item) => {
      expect(item.id).toMatch(/^alpha-/);
    });
  });

  // AC1: workspace-beta returns 20 items with IDs completely different from alpha.
  it('returns 20 items for workspace-beta with different IDs from alpha', async () => {
    const alphaResult = await client.query({
      query: GET_WORKSPACE_CONTENT,
      variables: { workspaceId: WORKSPACE_ALPHA_ID },
      fetchPolicy: 'network-only',
    });
    const betaResult = await client.query({
      query: GET_WORKSPACE_CONTENT,
      variables: { workspaceId: WORKSPACE_BETA_ID },
      fetchPolicy: 'network-only',
    });
    if (!alphaResult.data || !betaResult.data) throw new Error('Query returned no data');

    const alphaIds = new Set(alphaResult.data.workspaceContent.items.map((i) => i.id));

    expect(betaResult.data.workspaceContent.items).toHaveLength(20);
    betaResult.data.workspaceContent.items.forEach((item) => {
      expect(alphaIds.has(item.id)).toBe(false);
    });
  });

  it('filters by search term (case-insensitive)', async () => {
    const result = await client.query({
      query: GET_WORKSPACE_CONTENT,
      variables: { workspaceId: WORKSPACE_ALPHA_ID, search: 'streaming' },
      fetchPolicy: 'network-only',
    });
    if (!result.data) throw new Error('Query returned no data');

    expect(result.data.workspaceContent.items.length).toBeGreaterThanOrEqual(1);
    result.data.workspaceContent.items.forEach((item) => {
      expect(item.title.toLowerCase()).toContain('streaming');
    });
  });
});

// AC2: publishContent never resolves when the publish-timeout flag is set.
describe('graphql-mocks — publishContent (AC2: timeout scenario)', () => {
  let client: ApolloClient;

  beforeEach(() => {
    vi.useFakeTimers();
    client = makeClient();
  });

  afterEach(() => {
    clearAllFlags();
    vi.useRealTimers();
  });

  it('never resolves when publish-timeout flag is active', async () => {
    setScenarioFlag(scenarioFlag.PublishTimeout);

    let resolved = false;
    let rejected = false;

    client
      .mutate({
        mutation: PUBLISH_CONTENT,
        variables: { workspaceId: WORKSPACE_ALPHA_ID, contentId: 'alpha-1' },
      })
      .then(() => {
        resolved = true;
      })
      .catch(() => {
        rejected = true;
      });

    // Advance 11 s — well past the > 10 s threshold the spec requires.
    await vi.advanceTimersByTimeAsync(11_000);

    expect(resolved).toBe(false);
    expect(rejected).toBe(false);
  });
});

// AC3: publishContent returns PERMISSION_DENIED when the flag is set.
describe('graphql-mocks — publishContent (AC3: permission denied scenario)', () => {
  let client: ApolloClient;

  beforeEach(() => {
    client = makeClient();
  });

  afterEach(() => {
    clearAllFlags();
  });

  it('returns PERMISSION_DENIED when publish-permission-denied flag is active', async () => {
    setScenarioFlag(scenarioFlag.PublishPermissionDenied);

    const result = await client.mutate({
      mutation: PUBLISH_CONTENT,
      variables: { workspaceId: WORKSPACE_ALPHA_ID, contentId: 'alpha-1' },
    });

    expect(result.data?.publishContent.success).toBe(false);
    expect(result.data?.publishContent.errorCode).toBe('PERMISSION_DENIED');
  });

  it('succeeds by default when no flags are active', async () => {
    const result = await client.mutate({
      mutation: PUBLISH_CONTENT,
      variables: { workspaceId: WORKSPACE_ALPHA_ID, contentId: 'alpha-1' },
    });

    expect(result.data?.publishContent.success).toBe(true);
    expect(result.data?.publishContent.errorCode).toBeNull();
    expect(result.data?.publishContent.content?.publicationStatus).toBe('PUBLISHED');
  });
});

describe('graphql-mocks — operationName constants', () => {
  it('exports all required operation names', () => {
    expect(operationName.GetWorkspaces).toBe('GetWorkspaces');
    expect(operationName.GetWorkspacePermissions).toBe('GetWorkspacePermissions');
    expect(operationName.GetWorkspaceContent).toBe('GetWorkspaceContent');
    expect(operationName.GetContentDetail).toBe('GetContentDetail');
    expect(operationName.UpdateContentMetadata).toBe('UpdateContentMetadata');
    expect(operationName.PublishContent).toBe('PublishContent');
    expect(operationName.UnpublishContent).toBe('UnpublishContent');
  });
});

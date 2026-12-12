import { describe, it, expect, vi } from 'vitest';
import { screen, render } from '@/tests/render';
import { createPermissions } from '@/tests/factories/permissions';
import { ContentDetail } from '../content-detail';
import { WORKSPACE_ALPHA_ID } from '@/shared/constants';

const onClose = vi.fn();
const refetchPermissions = vi.fn();
const ownerPermissions = createPermissions();

const renderDetail = (contentId = 'alpha-1') =>
  render(
    <ContentDetail
      workspaceId={WORKSPACE_ALPHA_ID}
      contentId={contentId}
      permissions={ownerPermissions}
      refetchPermissions={refetchPermissions}
      onClose={onClose}
    />,
    { initialEntries: [`/workspaces/${WORKSPACE_ALPHA_ID}/content?contentId=${contentId}`] },
  );

describe('ContentDetail', () => {
  it('shows loading state initially', () => {
    renderDetail();
    expect(screen.getByLabelText('Loading content detail…')).toBeInTheDocument();
  });

  it('renders content title after loading', async () => {
    renderDetail();
    expect(
      await screen.findByText('The Rise of Streaming: A Deep Dive'),
    ).toBeInTheDocument();
  });

  it('shows Publish button for Owner on a Draft item', async () => {
    renderDetail('alpha-2'); // alpha-2 is Draft
    expect(
      await screen.findByRole('button', { name: /publish content/i }),
    ).toBeInTheDocument();
  });

  it('shows not-found message for a missing contentId', async () => {
    renderDetail('nonexistent-id');
    expect(await screen.findByText('Content not found')).toBeInTheDocument();
  });
});

import { describe, it, expect } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { screen, renderWithProviders } from '@/test-utils/render';
import { ContentList } from '../content-list';
import { WORKSPACE_ALPHA_ID } from '@/shared/constants';

const renderList = (workspaceId = WORKSPACE_ALPHA_ID) =>
  renderWithProviders(<ContentList />, {
    initialPath: `/workspaces/${workspaceId}/content`,
    routePath: '/workspaces/:workspaceId/content',
    workspaceId,
  });

describe('ContentList', () => {
  it('shows a loading skeleton while fetching', () => {
    renderList();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders content items after loading', async () => {
    renderList();
    expect(
      await screen.findByText('The Rise of Streaming: A Deep Dive'),
    ).toBeInTheDocument();
  });

  it('renders the content count', async () => {
    renderList();
    expect(await screen.findByText(/^\d+ items?$/)).toBeInTheDocument();
  });

  it('shows empty state when no items match a search', async () => {
    renderList();

    await screen.findByText('The Rise of Streaming: A Deep Dive');

    const search = screen.getByLabelText('Search content');
    fireEvent.change(search, { target: { value: 'xyzxyznonexistent' } });

    expect(
      await screen.findByText(/No results match/i, {}, { timeout: 5000 }),
    ).toBeInTheDocument();
  });
});

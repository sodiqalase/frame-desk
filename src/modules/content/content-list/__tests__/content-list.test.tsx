import { describe, it, expect } from 'vitest';
import { screen, render, userEvent } from '@/tests/render';
import { ContentList } from '../content-list';
import { WORKSPACE_ALPHA_ID } from '@/shared/constants';

const renderList = (workspaceId = WORKSPACE_ALPHA_ID) =>
  render(<ContentList />, {
    initialEntries: [`/workspaces/${workspaceId}/content`],
  });

describe('ContentList', () => {
  it('shows a loading skeleton while fetching', () => {
    renderList();
    expect(screen.getByLabelText('Loading content…')).toBeInTheDocument();
  });

  it('renders content items after loading', async () => {
    renderList();
    expect(
      await screen.findByText('The Rise of Streaming: A Deep Dive'),
    ).toBeInTheDocument();
  });

  it('renders the content count', async () => {
    renderList();
    expect(await screen.findByText(/item/i)).toBeInTheDocument();
  });

  it('shows empty state when no items match a search', async () => {
    const user = userEvent.setup();
    renderList();

    // Wait for items to load first
    await screen.findByText('The Rise of Streaming: A Deep Dive');

    const search = screen.getByLabelText('Search content');
    await user.type(search, 'xyzxyznonexistent');

    expect(await screen.findByText(/No results match/i)).toBeInTheDocument();
  });
});

import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders, screen } from '@/test-utils/render';
import { createContentItem } from '@/test-utils/factories/content-item';
import { processingStatus, publicationStatus } from '@/modules/content/shared/constants';
import { ContentTable } from '../content-table';
import type { ContentTableProps } from '../types';

const defaultProps: ContentTableProps = {
  items: [],
  isLoading: false,
  isError: false,
  hasFilters: false,
  onRowPress: vi.fn(),
  onRetry: vi.fn(),
  onClearFilters: vi.fn(),
  totalCount: 0,
  page: 1,
  pageSize: 20,
  onPageChange: vi.fn(),
  onPageSizeChange: vi.fn(),
};

describe('ContentTable', () => {
  it('shows a live-region status element while loading', () => {
    renderWithProviders(<ContentTable {...defaultProps} isLoading />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders item titles, type labels, and formatted dates', () => {
    const item = createContentItem({
      title: 'Test Article',
      lastUpdatedAt: '2026-11-01T10:00:00Z',
    });
    renderWithProviders(<ContentTable {...defaultProps} items={[item]} totalCount={1} />);
    expect(screen.getByText('Test Article')).toBeInTheDocument();
    expect(screen.getByText('Video')).toBeInTheDocument();
    expect(screen.getByText('01 Nov 2026')).toBeInTheDocument();
  });

  it('shows a processing indicator for items in PROCESSING state', () => {
    const item = createContentItem({ processingStatus: processingStatus.Processing });
    renderWithProviders(<ContentTable {...defaultProps} items={[item]} totalCount={1} />);
    expect(screen.getByLabelText('Content is processing')).toBeInTheDocument();
  });

  it('shows "No content yet" when items is empty and no filters are active', () => {
    renderWithProviders(<ContentTable {...defaultProps} />);
    expect(screen.getByText('No content yet')).toBeInTheDocument();
  });

  it('shows "No results match your filters" when items is empty and filters are active', () => {
    renderWithProviders(<ContentTable {...defaultProps} hasFilters />);
    expect(screen.getByText('No results match your filters')).toBeInTheDocument();
  });

  it('calls onClearFilters when the clear button is clicked in the empty-filter state', async () => {
    const onClearFilters = vi.fn();
    const { user } = renderWithProviders(
      <ContentTable {...defaultProps} hasFilters onClearFilters={onClearFilters} />,
    );
    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(onClearFilters).toHaveBeenCalledOnce();
  });

  it('shows the error state when isError is true', () => {
    renderWithProviders(<ContentTable {...defaultProps} isError />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Failed to load content')).toBeInTheDocument();
  });

  it('calls onRetry when the Try again button is clicked', async () => {
    const onRetry = vi.fn();
    const { user } = renderWithProviders(
      <ContentTable {...defaultProps} isError onRetry={onRetry} />,
    );
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('calls onRowPress with the correct item when a row is clicked', async () => {
    const onRowPress = vi.fn();
    const item = createContentItem({ title: 'Clickable Row' });
    const { user } = renderWithProviders(
      <ContentTable {...defaultProps} items={[item]} totalCount={1} onRowPress={onRowPress} />,
    );
    await user.click(screen.getByText('Clickable Row'));
    expect(onRowPress).toHaveBeenCalledWith(item);
  });

  it('renders the correct publication status badge for each item', () => {
    const published = createContentItem({
      id: 'p1',
      title: 'Published Item',
      publicationStatus: publicationStatus.Published,
    });
    const draft = createContentItem({
      id: 'd1',
      title: 'Draft Item',
      publicationStatus: publicationStatus.Draft,
    });
    renderWithProviders(
      <ContentTable {...defaultProps} items={[published, draft]} totalCount={2} />,
    );
    expect(screen.getByText('Published')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('hides pagination while loading', () => {
    renderWithProviders(<ContentTable {...defaultProps} isLoading totalCount={30} />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('shows pagination when items are present', () => {
    const items = Array.from({ length: 5 }, (_, i) =>
      createContentItem({ id: `item-${i}`, title: `Item ${i}` }),
    );
    renderWithProviders(
      <ContentTable {...defaultProps} items={items} totalCount={25} />,
    );
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });

  it('calls onRowPress when the View details dropdown item is activated', async () => {
    const onRowPress = vi.fn();
    const item = createContentItem({ title: 'Dropdown Row' });
    const { user } = renderWithProviders(
      <ContentTable {...defaultProps} items={[item]} totalCount={1} onRowPress={onRowPress} />,
    );
    await user.click(screen.getByRole('button', { name: `Actions for ${item.title}` }));
    await user.click(await screen.findByText('View details'));
    expect(onRowPress).toHaveBeenCalledWith(item);
  });

  it('renders the content type label as text', () => {
    const item = createContentItem({ contentType: 'ARTICLE' });
    renderWithProviders(<ContentTable {...defaultProps} items={[item]} totalCount={1} />);
    expect(screen.getByText('Article')).toBeInTheDocument();
  });

  it('renders the visibility in lowercase', () => {
    const item = createContentItem({ visibility: 'PUBLIC' });
    renderWithProviders(<ContentTable {...defaultProps} items={[item]} totalCount={1} />);
    expect(screen.getByText('public')).toBeInTheDocument();
  });

  it('shows the "Content items" table label', () => {
    renderWithProviders(<ContentTable {...defaultProps} />);
    expect(screen.getByRole('grid', { name: /content items/i })).toBeInTheDocument();
  });

  it('does not render page navigation when there are no items', () => {
    renderWithProviders(<ContentTable {...defaultProps} items={[]} totalCount={0} />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});

import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders, screen } from '@/test-utils/render';
import { createContentItem } from '@/test-utils/factories/content-item';
import { processingStatus } from '@/modules/content/shared/constants';
import { ContentCardList } from '../content-card-list';
import type { ContentCardListProps } from '../types';

const defaultProps: ContentCardListProps = {
  items: [],
  isLoading: false,
  isError: false,
  hasFilters: false,
  onCardPress: vi.fn(),
  onRetry: vi.fn(),
  onClearFilters: vi.fn(),
  totalCount: 0,
  page: 1,
  pageSize: 20,
  onPageChange: vi.fn(),
  onPageSizeChange: vi.fn(),
};

describe('ContentCardList', () => {
  it('shows a live-region status element while loading', () => {
    renderWithProviders(<ContentCardList {...defaultProps} isLoading />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders each item title as a pressable button', () => {
    const item = createContentItem({ title: 'Mobile Card Item' });
    renderWithProviders(<ContentCardList {...defaultProps} items={[item]} totalCount={1} />);
    expect(
      screen.getByRole('button', { name: `Open actions for ${item.title}` }),
    ).toBeInTheDocument();
  });

  it('calls onCardPress with the correct item when a card is pressed', async () => {
    const onCardPress = vi.fn();
    const item = createContentItem({ title: 'Pressable Card' });
    const { user } = renderWithProviders(
      <ContentCardList
        {...defaultProps}
        items={[item]}
        totalCount={1}
        onCardPress={onCardPress}
      />,
    );
    await user.click(
      screen.getByRole('button', { name: `Open actions for ${item.title}` }),
    );
    expect(onCardPress).toHaveBeenCalledWith(item);
  });

  it('shows a processing indicator for items in PROCESSING state', () => {
    const item = createContentItem({ processingStatus: processingStatus.Processing });
    renderWithProviders(<ContentCardList {...defaultProps} items={[item]} totalCount={1} />);
    expect(screen.getByText(/Processing/i)).toBeInTheDocument();
  });

  it('shows "No content yet" when items is empty and no filters are active', () => {
    renderWithProviders(<ContentCardList {...defaultProps} />);
    expect(screen.getByText('No content yet')).toBeInTheDocument();
  });

  it('shows "No results match your filters" when items is empty and filters are active', () => {
    renderWithProviders(<ContentCardList {...defaultProps} hasFilters />);
    expect(screen.getByText('No results match your filters')).toBeInTheDocument();
  });

  it('shows the error state when isError is true', () => {
    renderWithProviders(<ContentCardList {...defaultProps} isError />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Failed to load content')).toBeInTheDocument();
  });

  it('calls onRetry when the Try again button is clicked', async () => {
    const onRetry = vi.fn();
    const { user } = renderWithProviders(
      <ContentCardList {...defaultProps} isError onRetry={onRetry} />,
    );
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('renders the content list with aria-label "Content items"', () => {
    renderWithProviders(<ContentCardList {...defaultProps} />);
    expect(screen.getByRole('list', { name: /content items/i })).toBeInTheDocument();
  });

  it('shows pagination when items are present', () => {
    const items = Array.from({ length: 5 }, (_, i) =>
      createContentItem({ id: `item-${i}`, title: `Item ${i}` }),
    );
    renderWithProviders(
      <ContentCardList {...defaultProps} items={items} totalCount={25} />,
    );
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });
});

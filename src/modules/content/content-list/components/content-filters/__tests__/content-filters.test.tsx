import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders, screen, fireEvent } from '@/test-utils/render';
import { ContentFilters } from '../content-filters';
import type { ContentFiltersProps } from '../types';
import type { ContentListFilters } from '../../../types';

const emptyFilters: ContentListFilters = {
  search: '',
  contentType: '',
  publicationStatus: '',
  visibility: '',
};

const defaultProps: ContentFiltersProps = {
  filters: emptyFilters,
  onFiltersChange: vi.fn(),
  hasActiveFilters: false,
  onClearFilters: vi.fn(),
  localSearch: '',
  handleSearchChange: vi.fn(),
};

describe('ContentFilters', () => {
  it('renders a search input with the label "Search content"', () => {
    renderWithProviders(<ContentFilters {...defaultProps} />);
    expect(screen.getByLabelText('Search content')).toBeInTheDocument();
  });

  it('calls handleSearchChange when the search value changes', () => {
    const handleSearchChange = vi.fn();
    renderWithProviders(
      <ContentFilters {...defaultProps} handleSearchChange={handleSearchChange} />,
    );
    fireEvent.change(screen.getByLabelText('Search content'), {
      target: { value: 'streaming' },
    });
    expect(handleSearchChange).toHaveBeenCalledWith('streaming');
  });

  it('shows the current localSearch value in the search input', () => {
    renderWithProviders(<ContentFilters {...defaultProps} localSearch="hello" />);
    expect(screen.getByLabelText('Search content')).toHaveValue('hello');
  });

  it('does not show the Clear filters button when no filters are active', () => {
    renderWithProviders(<ContentFilters {...defaultProps} hasActiveFilters={false} />);
    expect(screen.queryByRole('button', { name: /clear all filters/i })).not.toBeInTheDocument();
  });

  it('shows the Clear filters button when filters are active', () => {
    renderWithProviders(<ContentFilters {...defaultProps} hasActiveFilters />);
    expect(screen.getByRole('button', { name: /clear all filters/i })).toBeInTheDocument();
  });

  it('calls onClearFilters when the Clear filters button is clicked', async () => {
    const onClearFilters = vi.fn();
    const { user } = renderWithProviders(
      <ContentFilters {...defaultProps} hasActiveFilters onClearFilters={onClearFilters} />,
    );
    await user.click(screen.getByRole('button', { name: /clear all filters/i }));
    expect(onClearFilters).toHaveBeenCalledOnce();
  });

  it('renders the Type, Status, and Visibility filter controls', () => {
    renderWithProviders(<ContentFilters {...defaultProps} />);
    expect(screen.getByRole('option', { name: 'Video', hidden: true })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Published', hidden: true })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Public', hidden: true })).toBeInTheDocument();
  });
});

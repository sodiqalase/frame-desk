import { describe, it, expect } from 'vitest';
import { renderWithProviders, screen } from '@/test-utils/render';
import { publicationStatus } from '@/modules/content/shared/constants';
import type { PublicationStatus } from '@/modules/content/shared/constants';
import { ContentStatusBadge } from '../content-status-badge';

describe('ContentStatusBadge', () => {
  it('renders "Published" for PUBLISHED status', () => {
    renderWithProviders(<ContentStatusBadge status={publicationStatus.Published} />);
    expect(screen.getByText('Published')).toBeInTheDocument();
  });

  it('renders "Draft" for DRAFT status', () => {
    renderWithProviders(<ContentStatusBadge status={publicationStatus.Draft} />);
    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('renders "Scheduled" for SCHEDULED status', () => {
    renderWithProviders(<ContentStatusBadge status={publicationStatus.Scheduled} />);
    expect(screen.getByText('Scheduled')).toBeInTheDocument();
  });

  it('renders "Archived" for ARCHIVED status', () => {
    renderWithProviders(<ContentStatusBadge status={publicationStatus.Archived} />);
    expect(screen.getByText('Archived')).toBeInTheDocument();
  });

  it('falls back to the raw status string for an unknown value', () => {
    renderWithProviders(
      <ContentStatusBadge status={'UNKNOWN_STATUS' as PublicationStatus} />,
    );
    expect(screen.getByText('UNKNOWN_STATUS')).toBeInTheDocument();
  });
});

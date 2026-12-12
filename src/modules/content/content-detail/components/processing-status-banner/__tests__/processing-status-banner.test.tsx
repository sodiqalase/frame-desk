import { describe, it, expect } from 'vitest';
import { renderWithProviders, screen } from '@/test-utils/render';
import { ProcessingStatusBanner } from '../processing-status-banner';

describe('ProcessingStatusBanner', () => {
  it('has role="status"', () => {
    renderWithProviders(<ProcessingStatusBanner />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('communicates that content is processing', () => {
    renderWithProviders(<ProcessingStatusBanner />);
    expect(screen.getByText(/Content is processing/i)).toBeInTheDocument();
  });

  it('communicates that publishing is unavailable while processing', () => {
    renderWithProviders(<ProcessingStatusBanner />);
    expect(screen.getByText(/Publishing will be available/i)).toBeInTheDocument();
  });
});

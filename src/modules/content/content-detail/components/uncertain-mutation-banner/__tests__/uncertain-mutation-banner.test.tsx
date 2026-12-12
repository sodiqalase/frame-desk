import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders, screen } from '@/test-utils/render';
import { UncertainMutationBanner } from '../uncertain-mutation-banner';

describe('UncertainMutationBanner', () => {
  it('has role="status"', () => {
    renderWithProviders(<UncertainMutationBanner onRecheck={vi.fn()} />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders the status-unknown heading', () => {
    renderWithProviders(<UncertainMutationBanner onRecheck={vi.fn()} />);
    expect(screen.getByText('Status unknown')).toBeInTheDocument();
  });

  it('renders the re-check button', () => {
    renderWithProviders(<UncertainMutationBanner onRecheck={vi.fn()} />);
    expect(screen.getByRole('button', { name: /re-check/i })).toBeInTheDocument();
  });

  it('calls onRecheck when the re-check button is pressed', async () => {
    const onRecheck = vi.fn();
    const { user } = renderWithProviders(<UncertainMutationBanner onRecheck={onRecheck} />);
    await user.click(screen.getByRole('button', { name: /re-check/i }));
    expect(onRecheck).toHaveBeenCalledOnce();
  });

  it('shows "Checking…" and disables the button when isRechecking is true', () => {
    renderWithProviders(<UncertainMutationBanner onRecheck={vi.fn()} isRechecking />);
    const button = screen.getByRole('button', { name: /re-check/i });
    expect(button).toBeDisabled();
    expect(screen.getByText('Checking…')).toBeInTheDocument();
  });
});

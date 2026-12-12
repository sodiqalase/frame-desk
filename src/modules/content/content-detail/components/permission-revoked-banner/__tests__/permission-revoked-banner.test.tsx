import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders, screen } from '@/test-utils/render';
import { PermissionRevokedBanner } from '../permission-revoked-banner';

describe('PermissionRevokedBanner', () => {
  it('has role="alert"', () => {
    renderWithProviders(
      <PermissionRevokedBanner variant="permission-denied" onDismiss={vi.fn()} />,
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('renders the permission-denied heading', () => {
    renderWithProviders(
      <PermissionRevokedBanner variant="permission-denied" onDismiss={vi.fn()} />,
    );
    expect(screen.getByText('Your permissions have changed')).toBeInTheDocument();
  });

  it('renders the forbidden heading', () => {
    renderWithProviders(
      <PermissionRevokedBanner variant="forbidden" onDismiss={vi.fn()} />,
    );
    expect(screen.getByText(/Access denied/i)).toBeInTheDocument();
  });

  it('calls onDismiss when the dismiss button is pressed', async () => {
    const onDismiss = vi.fn();
    const { user } = renderWithProviders(
      <PermissionRevokedBanner variant="permission-denied" onDismiss={onDismiss} />,
    );
    await user.click(screen.getByRole('button', { name: /dismiss/i }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

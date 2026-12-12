import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { render, userEvent } from '@/tests/render';
import { useRole } from '@/app/providers/use-role';
import { role } from '@/shared/constants';
import * as storage from '@/shared/lib/storage';

// ─── Test component ───────────────────────────────────────────────────────────

const RoleDisplay = () => {
  const { role: currentRole, setRole } = useRole();
  return (
    <div>
      <span data-testid="role">{currentRole}</span>
      <button onClick={() => setRole(role.Editor)}>Set Editor</button>
      <button onClick={() => setRole(role.Viewer)}>Set Viewer</button>
    </div>
  );
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('RoleProvider', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });

  it('defaults to Owner role', () => {
    render(<RoleDisplay />);
    expect(screen.getByTestId('role')).toHaveTextContent(role.Owner);
  });

  it('applies initialRole prop over localStorage default', () => {
    render(<RoleDisplay />, { initialRole: role.Viewer });
    expect(screen.getByTestId('role')).toHaveTextContent(role.Viewer);
  });

  it('updates the displayed role when setRole is called', async () => {
    const user = userEvent.setup();
    render(<RoleDisplay />);

    await user.click(screen.getByRole('button', { name: 'Set Editor' }));

    expect(screen.getByTestId('role')).toHaveTextContent(role.Editor);
  });

  it('persists the new role in localStorage', async () => {
    const setSpy = vi.spyOn(storage.storage, 'set');
    const user = userEvent.setup();
    render(<RoleDisplay />);

    await user.click(screen.getByRole('button', { name: 'Set Editor' }));

    expect(setSpy).toHaveBeenCalledWith('framedesk_role', role.Editor);
  });

  it('restores a previously persisted role from localStorage', () => {
    localStorage.setItem('framedesk_role', JSON.stringify(role.Editor));
    render(<RoleDisplay />);
    expect(screen.getByTestId('role')).toHaveTextContent(role.Editor);
  });
});

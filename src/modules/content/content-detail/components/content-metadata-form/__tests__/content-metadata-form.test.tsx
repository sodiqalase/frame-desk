import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderWithProviders, screen, fireEvent, waitFor } from '@/test-utils/render';
import { createContentItem } from '@/test-utils/factories/content-item';
import {
  scenarioFlag,
  setScenarioFlag,
  setMockRole,
  clearAllFlags,
} from '@/shared/lib/graphql-mock-flags';
import { WORKSPACE_ALPHA_ID, role } from '@/shared/constants';
import { ContentMetadataForm } from '../content-metadata-form';

afterEach(() => {
  clearAllFlags();
  setMockRole(role.Owner);
});

const item = createContentItem({
  id: 'alpha-2',
  workspaceId: WORKSPACE_ALPHA_ID,
  title: 'Original Title',
});

const renderForm = (overrides?: Partial<React.ComponentProps<typeof ContentMetadataForm>>) => {
  const onPermissionRevoked = vi.fn();
  const onSaved = vi.fn();

  const view = renderWithProviders(
    <ContentMetadataForm
      item={item}
      workspaceId={WORKSPACE_ALPHA_ID}
      onPermissionRevoked={onPermissionRevoked}
      onSaved={onSaved}
      {...overrides}
    />,
    {
      initialPath: `/workspaces/${WORKSPACE_ALPHA_ID}/content`,
      routePath: '/workspaces/:workspaceId/content',
      workspaceId: WORKSPACE_ALPHA_ID,
    },
  );
  return { ...view, onPermissionRevoked, onSaved };
};

describe('ContentMetadataForm', () => {
  it('renders the Title, Content type, and Visibility fields', () => {
    renderForm();
    expect(screen.getByRole('textbox', { name: /title/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /content type/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /visibility/i })).toBeInTheDocument();
  });

  it('pre-fills the title field with the item title', () => {
    renderForm();
    expect(screen.getByRole('textbox', { name: /title/i })).toHaveValue('Original Title');
  });

  it('the Save button is disabled when the form is not dirty', () => {
    renderForm();
    expect(screen.getByRole('button', { name: /save changes/i })).toBeDisabled();
  });

  it('the Save button is enabled after the title is changed', () => {
    renderForm();
    const titleInput = screen.getByRole('textbox', { name: /title/i });
    fireEvent.change(titleInput, { target: { value: 'New Title' } });
    expect(screen.getByRole('button', { name: /save changes/i })).toBeEnabled();
  });

  it('shows a validation error when the title is cleared and the form is submitted', async () => {
    const { user } = renderForm();
    const titleInput = screen.getByRole('textbox', { name: /title/i });
    await user.clear(titleInput);
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    expect(await screen.findByText(/title is required/i)).toBeInTheDocument();
  });

  it('calls onSaved after a successful save', async () => {
    const { onSaved } = renderForm();
    const titleInput = screen.getByRole('textbox', { name: /title/i });
    fireEvent.change(titleInput, { target: { value: 'Updated Title' } });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    await waitFor(() => expect(onSaved).toHaveBeenCalledOnce(), { timeout: 3000 });
  });

  it('calls onPermissionRevoked when the server returns PERMISSION_DENIED', async () => {
    setScenarioFlag(scenarioFlag.PermissionRevoked);
    const { onPermissionRevoked } = renderForm();
    const titleInput = screen.getByRole('textbox', { name: /title/i });
    fireEvent.change(titleInput, { target: { value: 'Any Change' } });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    await waitFor(() => expect(onPermissionRevoked).toHaveBeenCalledOnce(), {
      timeout: 3000,
    });
  });

  it('shows a save error message when the server returns a non-permission error', async () => {
    renderForm({ item: createContentItem({ id: 'nonexistent-id' }) });
    const titleInput = screen.getByRole('textbox', { name: /title/i });
    fireEvent.change(titleInput, { target: { value: 'Any Change' } });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    expect(
      await screen.findByRole('alert', {}, { timeout: 3000 }),
    ).toBeInTheDocument();
  });

  it('shows "Saving…" while the mutation is in flight', async () => {
    renderForm();
    const titleInput = screen.getByRole('textbox', { name: /title/i });
    fireEvent.change(titleInput, { target: { value: 'Saving Title' } });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    expect(await screen.findByText('Saving…')).toBeInTheDocument();
  });
});

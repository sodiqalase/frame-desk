import { describe, it, expect } from 'vitest';
import { useParams } from 'react-router';
import { screen, renderWithProviders } from '@/test-utils/render';
import { ContentList } from '@/modules/content/content-list/content-list';

const WorkspaceIdDisplay = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  return <span data-testid="workspace-id">{workspaceId}</span>;
};

describe('renderWithProviders', () => {
  it('delivers Apollo query data to the rendered component', async () => {
    renderWithProviders(<ContentList />, {
      initialPath: '/workspaces/workspace-alpha/content',
      routePath: '/workspaces/:workspaceId/content',
    });
    expect(
      await screen.findByText('The Rise of Streaming: A Deep Dive'),
    ).toBeInTheDocument();
  });

  it('provides URL params to rendered components', () => {
    renderWithProviders(<WorkspaceIdDisplay />, {
      initialPath: '/workspaces/workspace-alpha/content',
      routePath: '/workspaces/:workspaceId/content',
    });
    expect(screen.getByTestId('workspace-id')).toHaveTextContent('workspace-alpha');
  });

  it('creates an independent Apollo cache for each render', async () => {
    const { unmount } = renderWithProviders(<ContentList />, {
      initialPath: '/workspaces/workspace-alpha/content',
      routePath: '/workspaces/:workspaceId/content',
    });
    await screen.findByText('The Rise of Streaming: A Deep Dive');
    unmount();

    renderWithProviders(<ContentList />, {
      initialPath: '/workspaces/workspace-alpha/content',
      routePath: '/workspaces/:workspaceId/content',
    });
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});

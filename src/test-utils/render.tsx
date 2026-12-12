import type { ReactElement } from 'react';
import { render, renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TestProviders } from './providers';
import type {
  RenderHookWithProvidersOptions,
  RenderWithProvidersOptions,
} from './types';

export { createTestClient } from './providers';

export const renderWithProviders = (
  ui: ReactElement,
  {
    initialPath = '/',
    routePath = '*',
    workspaceId,
    ...renderOptions
  }: RenderWithProvidersOptions = {},
) => {
  const user = userEvent.setup();

  const result = render(ui, {
    wrapper: ({ children }) => (
      <TestProviders
        initialPath={initialPath}
        routePath={routePath}
        workspaceId={workspaceId}
      >
        {children}
      </TestProviders>
    ),
    ...renderOptions,
  });

  return { user, ...result };
};

export const renderHookWithProviders = <Result, Props>(
  hook: (props: Props) => Result,
  {
    initialPath = '/',
    routePath = '*',
    workspaceId,
    ...hookOptions
  }: RenderHookWithProvidersOptions<Props> = {},
) =>
  renderHook(hook, {
    wrapper: ({ children }) => (
      <TestProviders
        initialPath={initialPath}
        routePath={routePath}
        workspaceId={workspaceId}
      >
        {children}
      </TestProviders>
    ),
    ...hookOptions,
  });

export {
  screen,
  fireEvent,
  waitFor,
  waitForElementToBeRemoved,
  within,
  act,
} from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';

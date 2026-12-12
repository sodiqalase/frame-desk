import { describe, expect, it } from 'vitest';

describe('App bridge shim', () => {
  it('re-exports App from src/app/app.tsx', async () => {
    const module = await import('./App');
    expect(module.default).toBeDefined();
  });
});

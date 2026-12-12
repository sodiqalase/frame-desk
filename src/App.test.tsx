// App.tsx is a bridge shim re-exporting from src/app/app.tsx.
// This test verifies the re-export is intact; it will be removed
// when App.tsx is cleaned up in final polish.
import { describe, expect, it } from 'vitest';

describe('App bridge shim', () => {
  it('re-exports App from src/app/app.tsx', async () => {
    const module = await import('./App');
    expect(module.default).toBeDefined();
  });
});

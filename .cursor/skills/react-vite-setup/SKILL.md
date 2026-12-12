---
name: react-vite-setup
description: Scaffold a new React + Vite project with TypeScript, Tailwind CSS, ESLint, Prettier, Husky, lint-staged, Vitest and React Testing Library, then verify it works. Use whenever the user wants to start, bootstrap, scaffold or set up a new React app, frontend project or Vite project, even if they don't list the tools.
---

# React + Vite project setup

Creates a working project where lint, format, test, build and the pre-commit hook all pass.

## Before starting

- Get the project name. Ask only if none was given.
- Use npm unless the user asks for pnpm, yarn or bun, in which case translate the commands.
- Check `node -v`. Use the current Node LTS; old Node versions fail on recent Vite and lint-staged.
- If the target folder exists and isn't empty, stop and ask. Don't overwrite work.

Install latest versions rather than pinning from memory. If a command or config format has changed, check the tool's official docs instead of guessing.

## 1. Scaffold

```bash
npm create vite@latest <name> -- --template react-ts --eslint --no-interactive
cd <name>
npm install
```

`--eslint` matters: without it, the React templates use Oxlint.

## 2. Install tools

```bash
npm install tailwindcss @tailwindcss/vite
npm install -D prettier prettier-plugin-tailwindcss eslint-config-prettier \
  husky lint-staged \
  vitest jsdom @testing-library/react @testing-library/dom \
  @testing-library/jest-dom @testing-library/user-event \
  @vitest/coverage-v8 @vitest/eslint-plugin \
  eslint-plugin-testing-library eslint-plugin-jest-dom
```

If npm reports a peer dependency conflict (often an ESLint plugin that lags behind a new ESLint major), don't use `--force` or `--legacy-peer-deps`. Move ESLint and `@eslint/js` to the newest major that all plugins support, or leave out the lagging plugin, and tell the user which you did.

## 3. Configure Vite, Tailwind and Vitest

In `vite.config.ts`, keep the template's plugins, add `tailwindcss()`, import `defineConfig` from `vitest/config`, and add the `test` block:

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/test/**', 'src/**/*.test.{ts,tsx}'],
    },
  },
})
```

Replace `src/index.css` with:

```css
@import 'tailwindcss';
```

`src/test/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)
```

Replace the demo `src/App.tsx`, and delete `src/App.css` and any demo assets that are now unused:

```tsx
export default function App() {
  return (
    <main className="grid min-h-screen place-items-center">
      <h1 className="text-3xl font-bold">Hello, world</h1>
    </main>
  )
}
```

Make sure `src/main.tsx` still imports `App` correctly and imports `./index.css`.

`src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the heading', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /hello/i })).toBeInTheDocument()
  })
})
```

In `tsconfig.app.json` and `tsconfig.node.json`, make sure these are in `compilerOptions`, keeping the template's other settings:

```json
{
  "strict": true,
  "noUncheckedIndexedAccess": true,
  "noImplicitOverride": true,
  "noFallthroughCasesInSwitch": true
}
```

## 4. ESLint and Prettier

Edit the generated `eslint.config.js`; keep its React Hooks and React Refresh entries.

Add these imports:

```js
import vitest from '@vitest/eslint-plugin'
import prettier from 'eslint-config-prettier/flat'
import jestDom from 'eslint-plugin-jest-dom'
import testingLibrary from 'eslint-plugin-testing-library'
```

In the `**/*.{ts,tsx}` entry, replace `tseslint.configs.recommended` with `tseslint.configs.recommendedTypeChecked`, and add to its `languageOptions`:

```js
parserOptions: {
  projectService: true,
  tsconfigRootDir: import.meta.dirname,
},
```

Add `'coverage'` to the global ignores. Then append these entries, with `prettier` **last** so it switches off rules that conflict with formatting:

```js
{
  files: ['**/*.test.{ts,tsx}'],
  extends: [
    vitest.configs.recommended,
    testingLibrary.configs['flat/react'],
    jestDom.configs['flat/recommended'],
  ],
},
prettier,
```

`.prettierrc`:

```json
{
  "endOfLine": "lf",
  "semi": false,
  "singleQuote": true,
  "plugins": ["prettier-plugin-tailwindcss"],
  "tailwindStylesheet": "./src/index.css"
}
```

`.prettierignore`:

```
dist
coverage
package-lock.json
```

## 5. Scripts

Add to `package.json`, keeping the existing `dev`, `build` and `preview`:

```json
{
  "scripts": {
    "lint": "eslint . --max-warnings=0",
    "typecheck": "tsc -b",
    "test:coverage": "vitest run --coverage",
    "test": "vitest run",
    "test:watch": "vitest",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  },
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix --max-warnings=0", "prettier --write"],
    "*.{js,json,css,md,html}": "prettier --write"
  }
}
```

## 6. Environment consistency

Write the Node version in use to `.nvmrc` (`node -v > .nvmrc`), and set `engines.node` in `package.json` to that major or later.

`.editorconfig`:

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
indent_style = space
indent_size = 2
insert_final_newline = true
```

`.gitattributes` (stops Windows line endings from breaking hooks and format checks):

```
* text=auto eol=lf
```

Make sure `.gitignore` covers `coverage`, `.env` and `.env.*`, with `!.env.example` so an example file can be committed.

## 7. Husky

Husky needs a git repository. If the project is inside an existing repo (check with `git rev-parse --show-toplevel`), don't run `git init`; tell the user that hooks must be set up from the repo root, and ask how to proceed.

```bash
git init
npx husky init
```

Change the `prepare` script to `husky || true`, so installs without dev dependencies don't fail.

Then overwrite `.husky/pre-commit` with:

```sh
npx lint-staged
npm run typecheck
npm test
```

Type checking runs on the whole project because `tsc` can't check staged files in isolation with the project config.

## 8. CI

Hooks can be skipped, so CI runs the same checks. Create `.github/workflows/ci.yml` (skip if the user uses another CI system, and translate it instead). Check that the action versions are still current.

```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run format:check
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test:coverage
      - run: npm run build
```

Name the initial branch `main` (`git branch -M main`) for a repo you created.

## 9. Verify

```bash
npm run format
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npm run build
git add -A
sh .husky/pre-commit
```

Fix any failure before reporting success. Don't disable rules or skip tests to get a pass. Don't commit unless the user asks.

## Report

Say what was set up, list the main scripts, and mention anything that failed or differed from these steps.

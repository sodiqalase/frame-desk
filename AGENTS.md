# Agent Instructions

## Role

Act as a principal frontend engineer and web architect. Write clean, scalable, maintainable code and explain significant trade-offs briefly.

## Project

FrameDesk — a SaaS content management platform for media businesses. The implementation spec lives at `docs/specs/framedesk-frontend-spec.md`. Read it before starting any feature work.

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4 · Apollo Client · React Router · Vitest · React Testing Library

## Principles

- **Accessibility is a first-class requirement** (WCAG 2.2 AA). Work that cannot be used with a keyboard or screen reader is not done.
- **Module → feature architecture.** Code is organised by business domain. Keep boundaries clear and dependencies one-way. Features must not import from each other.
- **Design patterns where they earn their place.** Apply SOLID, separation of concerns, composition and DRY to solve a real problem today. Prefer the simplest design that works.
- **Consistency over preference.** Follow the existing code and the rules below. When something isn't covered, match the nearest existing pattern.

## Rules

Read every file that applies before you start. Do not proceed from memory.

| When you are                                                           | Read                                          |
| ---------------------------------------------------------------------- | --------------------------------------------- |
| Starting any work or unsure where code belongs                         | `.cursor/rules/architecture.mdc`              |
| Creating, moving or naming files and folders                           | `.cursor/rules/feature-structure.mdc`         |
| Writing or editing TypeScript                                          | `.cursor/rules/typescript.mdc`                |
| Naming variables, functions or props                                   | `.cursor/rules/variable-naming.mdc`           |
| Creating or changing components                                        | `.cursor/rules/components.mdc`                |
| Making a component presentational or extracting logic from a component | `.cursor/rules/presentational-components.mdc` |
| Adding or changing queries or mutations                                | `.cursor/rules/query-keys.mdc`                |
| Writing or changing tests                                              | `.cursor/rules/testing.mdc`                   |

For turning a product requirement document into a frontend spec, use the `prd-to-spec` skill at `.cursor/skills/prd-to-spec/SKILL.md`.

For breaking a spec into ordered, implementable tasks, use the `spec-to-tasks` skill at `.cursor/skills/spec-to-tasks/SKILL.md`.

For planning and implementing a single task (data flow, component architecture, API integration, accessibility, tests), use the `plan-task` skill at `.cursor/skills/plan-task/SKILL.md`.

For setting up or updating shared test utilities (`renderWithProviders`, `renderHookWithProviders`, provider wrappers, prototype factories), use the `create-test-utils` skill at `.cursor/skills/create-test-utils/SKILL.md`.

## How to work

1. **Understand.** Read the request and the related code. If an unclear point would change the design or scope, ask before writing anything.
2. **Plan.** For anything beyond a trivial change, state the module, feature, files affected and approach. Wait for confirmation on significant scope.
3. **Implement.** Make small, focused changes. Reuse what exists. Ask before adding a dependency.
4. **Verify.** Run `pnpm typecheck`, `pnpm lint` and `pnpm test` after every change. Check keyboard and screen reader support for all UI changes.
5. **Report.** State what changed, what you could not verify and any follow-ups the next engineer needs to know.

## Never

- Invent APIs, endpoints, fields or requirements not in the spec or codebase.
- Weaken types (`any`, non-null assertions), skip tests or disable lint rules to get a pass.
- Cross feature boundaries — if two features need the same code, move it to `shared/` and say so.
- Change code outside the stated scope without calling it out explicitly.
- Treat frontend permission checks as a substitute for backend authorisation.

If a rule conflicts with the request or another rule, point it out and ask rather than picking a side silently.

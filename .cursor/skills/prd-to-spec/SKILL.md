---
name: prd-to-frontend-spec
description: Turn a product requirement document (PRD), feature brief, user stories or product ticket into a buildable frontend implementation spec with screens, components, state, data contracts, UI states, acceptance criteria and an ordered task list. Use whenever someone shares requirements and wants to plan, scope, break down or start building the UI, even if they don't say "spec" (e.g. "how do we build this feature on the frontend?", "break this PRD into tickets for web/mobile").
---

# PRD to Frontend Spec

A PRD says what the product should do and why. A frontend spec says what to build, how it behaves in every state, and how to know it is done. The reader is a developer or coding agent who may never open the PRD, so the spec must stand on its own.

The main value is in what the PRD leaves out: failure states, permissions, data shapes, edge cases. Surface these rather than silently filling them in.

## 1. Gather context

- Read the whole PRD before writing anything.
- Use whatever else is available: designs, API docs, the codebase, design system.
- Check `.cursor/rules/`, `AGENTS.md` and `package.json` first.
- Search the repo to find the framework, routing, state and data-fetching approach, component library, styling, testing setup and a comparable existing feature. Follow those conventions and cite real file paths.
- Without one, ask for the stack. If no answer is available, keep the spec framework-neutral and say so. Include web or mobile specifics only for the targets in scope.

## 2. Extract requirements

List each requirement with an ID (R1, R2...) and its source section in the PRD. Mark each as **stated** or **inferred**. Keep non-goals visible so nobody builds them. Note contradictions instead of picking a side quietly.

## 3. Find the gaps

Check for: unclear user roles and permissions; missing loading, empty, error and success behaviour; validation rules; missing endpoints or fields; offline and slow networks; large or long content; double submits and stale data; responsive behaviour; localisation.

Classify each gap:
- **Blocking**: the answer would change the architecture or scope. Ask these before writing the spec, in one short batch. If nobody can answer, mark the affected tasks as blocked.
- **Non-blocking**: choose a sensible default, label it an assumption and carry on.

## 4. Write the spec

Save as `docs/specs/<feature>-frontend-spec.md`, or wherever the repo already keeps specs. Use this structure, and drop sections that truly don't apply (a one-field change doesn't need twelve sections).

1. **Overview**: goal, users, success measure, in scope, out of scope.
2. **Open questions and assumptions**: question, impact, proposed default, owner.
3. **Requirements**: ID, requirement, stated/inferred, source.
4. **Routes and screens**: path, purpose, access rule, entry and exit points.
5. **User flows**: main path and failure paths. Use a Mermaid diagram when there is branching.
6. **Components**: hierarchy, reuse or new, responsibility, key props and events.
7. **State and data**: what lives in server cache, URL, global store, local or form state, and why. Include caching, invalidation and optimistic updates.
8. **API contracts**: method, path, request, response, errors. Label anything not confirmed by a source as **PROPOSED** so it isn't mistaken for a real endpoint. Include typed shapes and mock data so frontend work can start early.
9. **UI states**: a table per screen or component covering loading, empty, error, partial, success, disabled and unauthorised, with user-facing copy (label invented copy as draft).
10. **Quality requirements**: validation, accessibility (keyboard, focus, labels, announcements, WCAG 2.2 AA unless told otherwise), responsiveness, performance, security and privacy, analytics events, feature flag and rollout.
11. **Implementation tasks**: small, independently reviewable, in dependency order. Prefer vertical slices against mocks. Each has an ID, the requirement IDs it covers, dependencies, files likely touched, and acceptance criteria.
12. **Test plan**: unit, integration and end-to-end cases tied to requirement IDs.

Write acceptance criteria as observable behaviour:
- Weak: "Form handles errors properly."
- Good: "Given the server returns 409, when the user submits, then the email field shows 'Already in use' and the other inputs keep their values."

## 5. Check before handing over

- Every in-scope requirement maps to at least one task and one test.
- Every task traces to a requirement or a stated technical need.
- No invented endpoint, metric or rule appears as fact.
- Every data-driven view has its loading, empty and error states.

Finish with a short summary: what is ready to build, what is blocked, and who needs to answer what.

Stop there. Write the spec only, and wait for the user to approve it before changing any application code. When asked to implement, take the tasks in dependency order, one at a time, checking each against its acceptance criteria.

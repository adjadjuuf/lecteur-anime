---
name: frontend-react
description: Build, refactor, and review React and Next.js interfaces with senior-level practices. Use for components, hooks, state, data fetching, TypeScript, accessibility, performance, and frontend tests.
---

# Senior React practices

Use this skill when implementing or reviewing React UI, including Next.js pages, components, hooks, client-side state, and tests. First inspect the relevant files and follow the repository's existing framework version, architecture, styling, and naming conventions. Prefer a small, complete change over introducing new abstractions or dependencies.

## Component design

- Give components one clear responsibility. Keep rendering and user interaction easy to follow; extract a component or hook when it creates a meaningful reusable boundary, not just to shorten a file.
- Prefer composition and explicit props over deeply nested conditionals, hidden context dependencies, or overly configurable components.
- Keep state as close as possible to the components that own it. Lift it only when multiple parts of the UI need to coordinate.
- Use stable, meaningful keys for mapped elements. Avoid array indexes when items can be reordered, inserted, or removed.
- Keep render functions pure: do not mutate props, state, or module-level data, and do not perform I/O during render.

## State, hooks, and effects

- Follow the Rules of Hooks. Keep hook calls unconditional and at the top level of a component or custom hook.
- Store only values that cannot be derived from existing props or state. Derive filtered, sorted, and formatted values during render:

  ```tsx
  const visibleAnime = anime.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase()),
  );
  ```

- Treat effects as synchronization with systems outside React (such as subscriptions, timers, or browser APIs), not as a way to calculate render data or mirror props into state.
- Make every effect's dependencies complete. Clean up subscriptions, timers, and listeners; cancel or ignore stale asynchronous work where needed.
- Prefer event handlers for work caused by a user action. Avoid effects that trigger other state updates when a direct update or derived value is sufficient.
- Use `useMemo` and `useCallback` only when there is a measured or clear reason, such as expensive computation or a memoized child that benefits. They are not correctness tools.

## TypeScript

- Model component props, API responses, and state with useful, explicit types. Prefer `unknown` plus validation for untrusted data over `any` or unchecked assertions.
- Use discriminated unions for mutually exclusive UI states and handle all cases:

  ```tsx
  type LoadState<T> =
    | { status: "loading" }
    | { status: "error"; message: string }
    | { status: "success"; data: T };
  ```

- Avoid non-null assertions and broad casts when a type guard, a narrower type, or a more accurate API type can express the invariant.
- Keep types near the code that owns them unless they are genuinely shared.

## Next.js and data boundaries

- Follow the installed Next.js router and version. In the App Router, keep components as Server Components by default; add `"use client"` only where browser APIs, client state, effects, or event handlers are needed.
- Keep client boundaries small. Do not pass non-serializable values across a Server/Client Component boundary.
- Fetch data at the appropriate route or server boundary when possible. For client fetching, represent loading, success, empty, and error states explicitly; handle cancellation or stale responses where relevant.
- Validate and normalize external API data at its boundary instead of letting uncertain response shapes leak through the UI.
- Access browser-only APIs such as `localStorage` only on the client. Account for server rendering and hydration; do not make the initial server and client render disagree.
- Never expose secrets in client code or treat browser-provided data as trusted.

## UX, accessibility, and resilience

- Use semantic HTML before adding ARIA. Ensure controls have accessible names, links and buttons have the correct purpose, and interactive elements work with a keyboard.
- Preserve visible focus, sufficient contrast, and meaningful alternative text. Associate form labels and validation messages with their fields.
- Make loading, empty, error, and success states intentional and consistent with existing UI patterns. Do not silently hide failures or present stale/invalid data as success.
- Keep user-facing text clear and use the project's existing localization approach.
- Avoid `dangerouslySetInnerHTML`; if rendering trusted rich content is required, use the project's approved sanitization path.

## Performance and testing

- Start with simple, readable code. Use stable list keys, avoid unnecessary state-driven rerenders, and measure before adding memoization or caching complexity.
- Keep large lists and expensive work in mind, but use virtualization or more advanced optimization only when the actual UI needs it.
- Test observable behavior and important edge cases rather than implementation details. Cover user interactions, empty/error states, and accessibility-relevant behavior when applicable.
- Reuse the repository's test, lint, and type-check commands. Run the smallest relevant checks after a change and report any checks that could not be run.

## Implementation workflow

1. Inspect the relevant component, its callers, nearby tests, and existing project conventions.
2. Identify state ownership, server/client boundaries, and loading/error behavior before editing.
3. Make the smallest change that fully addresses the request; update directly related tests or documentation.
4. Review the diff for regressions, accessibility, typing, and unnecessary complexity, then run targeted validation.

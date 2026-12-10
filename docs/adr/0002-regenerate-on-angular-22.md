# 0002: Regenerate the app on Angular 22 instead of running ng update

- Status: Accepted
- Date: 2026-12-09

## Context

The client was Angular 6 (NgModules, Karma, Protractor, TSLint, `apollo-angular` 1). That toolchain does not run on a current
Node, and walking `ng update` through sixteen major versions with Apollo 1.x peers would be fragile (README, PR #1).

## Decision

Generate a new project with the current Angular CLI (esbuild application builder, Vitest for unit tests) and port the six
components by hand to standalone components and signals, with Apollo Client 4 and `apollo-angular` 14. Screens, routes and
GraphQL documents stay the same. ESLint 9 (angular-eslint, typescript-eslint) and Prettier replace TSLint; Protractor e2e is removed.

## Consequences

- The git history of `src/` is a rewrite, not a chain of upgrades.
- Tests use Apollo `MockLink`, so they run without the API.
- The dev server was not run in a browser during the migration; only the build and the mock-based tests were run (PR #1).

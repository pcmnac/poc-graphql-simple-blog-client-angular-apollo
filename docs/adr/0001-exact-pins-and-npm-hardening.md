# 0001: Pin every dependency exactly and harden npm

- Status: Accepted
- Date: 2026-12-09

## Context

The repo dated from 2018 with floating ranges. A new release of a dependency (or a malicious one) could change what gets installed.

## Decision

- All `dependencies` and `devDependencies` are exact versions; `package-lock.json` is committed and CI uses `npm ci`.
- `.npmrc` sets `save-exact=true`, `ignore-scripts=true`, `engine-strict=true`, `audit-level=high` and `min-release-age=3`.
  Install scripts can stay off because esbuild (used by the Angular builder) ships prebuilt platform packages.
- `engines.node` is `>=22.22.3` (the Angular CLI's own floor) and `packageManager` pins npm. npm stays the package manager.
- The package is `"private": true` and was renamed from the tutorial leftover `angular-tour-of-heroes`, which exists on npm under someone else.
- Dependabot moves the pins weekly with a 3-day cooldown (7 days for npm majors) and ignores TypeScript major bumps.

## Consequences

- Updates arrive as reviewable Dependabot PRs, not silently.
- No dependency install script runs; a package that needs one must be handled explicitly and documented.
- Versions younger than 3 days cannot be installed. TypeScript majors are bumped by hand.

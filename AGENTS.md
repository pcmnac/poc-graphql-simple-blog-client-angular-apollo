# AGENTS.md

Angular + Apollo Angular client for the simple blog GraphQL API (post list, post page, add/remove comments). A PoC; one of two
sample clients of `pcmnac/poc-graphql-simple-blog`. Not published to npm.

## Layout

- `src/app/blog-api.ts` GraphQL documents and the typed `BlogApi` service (the only code that talks to the API).
- `src/app/` components `posts`, `post-detail`, `comment`, `comment-form`; `app.config.ts` (router, HttpClient, `provideApollo`).
- `src/environments/` API URL (`http://localhost:8080/graphql`) for development and production builds.
- `.github/workflows/` CI (`ci.yml`) and CodeQL (`codeql.yml`). `docs/adr/` decisions.

## Commands

- `npm ci` install (Node >= 22.22.3; npm version pinned in `packageManager`)
- `npm run check` lint + prettier check + tests + build (what CI runs); also `npm run lint`, `npm run format`, `npm test`, `npm run build`
- `npm start` runs `ng serve` on http://localhost:4200 (needs the API on port 8080)
- Tests are Vitest through `ng test` with Apollo `MockLink`; no network.

## Conventions

- Every dependency in `package.json` is an exact version. Do not add `^`, `~` or `*`. `.npmrc` sets `save-exact`.
- `.npmrc` has `ignore-scripts=true`: no dependency lifecycle scripts run. Also `min-release-age=3`, `engine-strict=true`, `audit-level=high`.
- GitHub Actions are pinned by full commit SHA with a `# vX.Y.Z` comment.
- Dependabot commits start with the `⬆️` prefix; it ignores TypeScript major bumps.
- TypeScript is `strict` with `strictTemplates`.

## Do not

- Loosen pins, change the package manager (npm stays), or commit secrets.
- Raise `engines.node` or change the Angular major without checking the Angular CLI floor.
- Add deploy jobs or secrets to the workflows.

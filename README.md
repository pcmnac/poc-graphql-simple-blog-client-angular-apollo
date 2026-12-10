# poc-graphql-simple-blog-client-angular-apollo

A small **Angular + Apollo Angular** blog client: a post list, a post page with its comments, adding and removing comments.
It is one of two sample clients of the [poc-graphql-simple-blog](https://github.com/pcmnac/poc-graphql-simple-blog) GraphQL API
(the other is [poc-graphql-simple-blog-client-react-apollo](https://github.com/pcmnac/poc-graphql-simple-blog-client-react-apollo)).

## How the three repos fit together

| Repo                                                     | What                                        | Dev port |
| -------------------------------------------------------- | ------------------------------------------- | -------- |
| poc-graphql-simple-blog                                  | GraphQL API (Node/Express), `POST /graphql` | 8080     |
| poc-graphql-simple-blog-client-react-apollo              | React + Apollo Client                       | 3000     |
| poc-graphql-simple-blog-client-angular-apollo (this one) | Angular + Apollo Angular                    | 4200     |

This client calls `http://localhost:8080/graphql`, set in `src/environments/environment.ts` (development) and
`environment.production.ts` (production build). The API only accepts browser requests from the origins in its `CORS_ORIGINS`
setting, whose default includes this client's dev port 4200.

## Running

Requirements: Node.js >= 22.22.3 (Angular CLI requirement) and npm.

```sh
# terminal 1: the API (see its README)
git clone https://github.com/pcmnac/poc-graphql-simple-blog.git && cd poc-graphql-simple-blog && npm ci && npm start

# terminal 2: this client
npm ci
npm start        # ng serve, http://localhost:4200
```

Open <http://localhost:4200>: `/` redirects to `/posts`; `/post/:id` shows a post. Production build: `npm run build`
(output in `dist/poc-graphql-simple-blog-angular-apollo/browser`, static files).

## Scripts

`npm start`, `npm run build`, `npm run lint`, `npm run format` / `format:check`, `npm test` (Vitest through `ng test`,
Apollo `MockLink`, no network), `npm run check` (lint, format check, tests and build; what CI runs).

## Layout and decisions

- `src/app/blog-api.ts`: the GraphQL documents and a typed `BlogApi` service around `Apollo` (the only code that talks to the API).
- Components in `src/app/`: `posts`, `post-detail` (reads the `:id` route param as an input), `comment`, `comment-form`.
  After a mutation the post query is refetched.
- `src/app/app.config.ts`: router, `HttpClient`, and `provideApollo` with an `HttpLink` and an `InMemoryCache`.
- Moved from Angular 6 (NgModules, Karma, Protractor, TSLint, `apollo-angular` 1) to Angular 22 (standalone components, signals,
  esbuild builder, Vitest, ESLint) with Apollo Client 4. The old toolchain does not run on a current Node, so instead of walking
  `ng update` through sixteen major versions the project was regenerated with the current Angular CLI and the six components
  were ported by hand; the screens and GraphQL documents are unchanged.

## Supply-chain protections

- **No dependency install scripts.** `ignore-scripts=true` in `.npmrc`; esbuild, used by the Angular builder, ships prebuilt platform packages.
- **Exact versions, no ranges.** `save-exact=true`; every `dependencies`/`devDependencies` entry is exact. The lockfile is committed and CI installs with `npm ci`.
- **3-day quarantine.** `min-release-age=3` (days) in `.npmrc`: npm refuses versions published less than 3 days ago.
- **Engines enforced.** `engine-strict=true` with `"engines": {"node": ">=22.22.3"}` (the Angular CLI's own floor); `packageManager` pins the npm version.
- **GitHub Actions pinned by SHA** (`uses: owner/repo@<sha> # vX.Y.Z`), `contents: read` permissions, CodeQL and dependency review on pull requests.
- **Dependabot** (`.github/dependabot.yml`) bumps everything weekly with a 3-day cooldown.
- `npm audit` runs in CI and fails on high or critical advisories (`audit-level=high`).

## Documentation

[AGENTS.md](./AGENTS.md) (for coding agents), [docs/adr](./docs/adr/README.md) (decisions), [CONTRIBUTING.md](./CONTRIBUTING.md).

## Security

See [SECURITY.md](./SECURITY.md).

## License

MIT, see [LICENSE](./LICENSE).

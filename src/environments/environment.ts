/**
 * Build-time settings. The development build uses this file; the production build swaps in
 * `environment.production.ts` (see `fileReplacements` in angular.json).
 */
export const environment = {
  // Endpoint of poc-graphql-simple-blog. The API allows this client's origin (http://localhost:4200) by default.
  graphqlUrl: 'http://localhost:8080/graphql',
};

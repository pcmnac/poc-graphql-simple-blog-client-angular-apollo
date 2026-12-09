import { inject, Injectable } from '@angular/core';
import { gql } from '@apollo/client';
import { Apollo } from 'apollo-angular';
import { catchError, map, type Observable, of } from 'rxjs';

export interface PostSummary {
  id: number;
  title: string;
}
export interface PostComment {
  id: number;
  email: string | null;
  body: string;
}
export interface PostDetails extends PostSummary {
  body: string;
  comments: PostComment[];
}
export interface CommentInput {
  name: string;
  body: string;
  email?: string;
}

/** What a component renders: loading, failed, or the data. */
export interface QueryState<T> {
  loading: boolean;
  error?: unknown;
  data?: T;
}

export const POST_LIST = gql`
  query getPosts {
    posts {
      id
      title
    }
  }
`;

export const POST_DETAILS = gql`
  query getPost($id: Int!) {
    post(id: $id) {
      id
      title
      body
      comments {
        id
        email
        body
      }
    }
  }
`;

export const ADD_COMMENT = gql`
  mutation add($postId: Int!, $comment: CommentInput!) {
    addComment(postId: $postId, comment: $comment) {
      id
    }
  }
`;

export const REMOVE_COMMENT = gql`
  mutation remove($id: Int!) {
    removeComment(id: $id)
  }
`;

/** Turns an Apollo result stream into a state stream that never errors. */
// The documents above select every field the interfaces declare, so a complete result is cast to them
// (Apollo types `valueChanges` data as a deep partial).
function toState<T>(
  results: Observable<{ loading: boolean; data?: unknown; error?: unknown }>,
  pick: (data: unknown) => T | undefined,
): Observable<QueryState<T>> {
  return results.pipe(
    map(({ loading, data, error }) => ({ loading, error, data: pick(data) })),
    catchError((error: unknown) => of({ loading: false, error })),
  );
}

@Injectable({ providedIn: 'root' })
export class BlogApi {
  private readonly apollo = inject(Apollo);

  posts(): Observable<QueryState<PostSummary[]>> {
    return toState(
      this.apollo.watchQuery<{ posts: PostSummary[] }>({ query: POST_LIST }).valueChanges,
      (data) => (data as { posts: PostSummary[] } | undefined)?.posts,
    );
  }

  /** The query ref is returned so the caller can `refetch()` after a mutation. */
  watchPost(id: number) {
    const ref = this.apollo.watchQuery<{ post: PostDetails | null }, { id: number }>({
      query: POST_DETAILS,
      variables: { id },
    });
    const state: Observable<QueryState<PostDetails | null>> = toState(
      ref.valueChanges,
      (data) => (data as { post: PostDetails | null } | undefined)?.post,
    );
    return { state, refetch: () => ref.refetch() };
  }

  addComment(postId: number, comment: CommentInput) {
    return this.apollo.mutate({ mutation: ADD_COMMENT, variables: { postId, comment } });
  }

  removeComment(id: number) {
    return this.apollo.mutate({ mutation: REMOVE_COMMENT, variables: { id } });
  }
}

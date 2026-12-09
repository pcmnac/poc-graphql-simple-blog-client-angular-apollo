import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { InMemoryCache } from '@apollo/client';
import { MockLink } from '@apollo/client/testing';
import { provideApollo } from 'apollo-angular';
import { routes } from './app.routes';
import { ADD_COMMENT, POST_DETAILS, POST_LIST, REMOVE_COMMENT } from './blog-api';

type Mock = MockLink.MockedResponse;

const post = (comments: [number, string, string][]) => ({
  __typename: 'Post',
  id: 3,
  title: 'A post',
  body: 'The body',
  comments: comments.map(([id, email, body]) => ({ __typename: 'Comment', id, email, body })),
});
const details = (comments: [number, string, string][]): Mock => ({
  request: { query: POST_DETAILS, variables: { id: 3 } },
  result: { data: { post: post(comments) } },
});

async function open(url: string, mocks: Mock[]) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes, withComponentInputBinding()),
      provideApollo(() => ({ link: new MockLink(mocks), cache: new InMemoryCache() })),
    ],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  return harness;
}

/** Lets Apollo's (microtask/timer based) results reach the signals, then re-renders. */
async function until(harness: RouterTestingHarness, condition: () => boolean) {
  await vi.waitFor(() => {
    harness.detectChanges();
    expect(condition()).toBe(true);
  });
}

async function settle(harness: RouterTestingHarness) {
  for (let i = 0; i < 50; i++) {
    await new Promise((resolve) => setTimeout(resolve, 10));
    harness.detectChanges();
    if (!harness.routeNativeElement!.textContent!.includes('Loading...')) break;
  }
  await harness.fixture.whenStable();
}

describe('posts list', () => {
  const posts = [
    { __typename: 'Post', id: 1, title: 'First post' },
    { __typename: 'Post', id: 2, title: 'Second post' },
  ];

  it('redirects / to /posts and links each post to its page', async () => {
    const harness = await open('/', [
      { request: { query: POST_LIST }, result: { data: { posts } } },
    ]);
    await settle(harness);
    const links = Array.from<HTMLAnchorElement>(
      harness.routeNativeElement!.querySelectorAll('.posts a'),
    );
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/post/1', '/post/2']);
    expect(links[1].textContent).toContain('Second post');
  });

  it('shows an error when the API is unreachable', async () => {
    const harness = await open('/posts', [
      { request: { query: POST_LIST }, error: new Error('network down') },
    ]);
    await settle(harness);
    expect(harness.routeNativeElement!.querySelector('[role=alert]')?.textContent).toContain(
      'Error',
    );
  });
});

describe('post details', () => {
  it('queries with an Int id taken from the route and lists comments newest first', async () => {
    const harness = await open('/post/3', [
      details([
        [1, 'a@x.com', 'older'],
        [2, 'b@x.com', 'newer'],
      ]),
    ]);
    await settle(harness);
    const el = harness.routeNativeElement!;
    expect(el.querySelector('h2')?.textContent).toBe('A post');
    expect(Array.from(el.querySelectorAll('app-comment p')).map((p) => p.textContent)).toEqual([
      'newer',
      'older',
    ]);
  });

  it('adds a comment, omitting an empty email, and refetches', async () => {
    const added = vi.fn(() => ({ data: { addComment: { __typename: 'Comment', id: 9 } } }));
    const harness = await open('/post/3', [
      details([]),
      {
        request: {
          query: ADD_COMMENT,
          variables: { postId: 3, comment: { name: 'Ana', body: 'Nice post' } },
        },
        result: added,
      },
      details([[9, 'ana@x.com', 'Nice post']]),
    ]);
    await settle(harness);
    const el = harness.routeNativeElement!;
    const type = (selector: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(selector)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    type('#name', 'Ana');
    type('#body', 'Nice post');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await until(harness, () => el.querySelector('app-comment p')?.textContent === 'Nice post');

    expect(added).toHaveBeenCalledOnce();
    expect(el.querySelector<HTMLInputElement>('#name')!.value).toBe('');
  });

  it('does not send an invalid form', async () => {
    const harness = await open('/post/3', [details([])]);
    await settle(harness);
    const el = harness.routeNativeElement!;
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle(harness);
    expect(el.querySelector('form')!.classList).toContain('ng-invalid');
  });

  it('removes a comment and refetches', async () => {
    const removed = vi.fn(() => ({ data: { removeComment: true } }));
    const harness = await open('/post/3', [
      details([[5, 'c@x.com', 'bye']]),
      { request: { query: REMOVE_COMMENT, variables: { id: 5 } }, result: removed },
      details([]),
    ]);
    await settle(harness);
    const el = harness.routeNativeElement!;
    el.querySelector<HTMLButtonElement>('.removeButton')!.click();
    await until(harness, () => el.querySelector('app-comment') === null);
    expect(removed).toHaveBeenCalledOnce();
  });
});

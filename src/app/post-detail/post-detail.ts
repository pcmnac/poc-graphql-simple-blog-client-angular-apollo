import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { BlogApi } from '../blog-api';
import { CommentComponent } from '../comment/comment';
import { CommentFormComponent } from '../comment-form/comment-form';

@Component({
  selector: 'app-post-detail',
  imports: [RouterLink, CommentComponent, CommentFormComponent],
  templateUrl: './post-detail.html',
  styleUrl: './post-detail.css',
})
export class PostDetailComponent {
  private readonly api = inject(BlogApi);

  /** The `:id` route param (bound by `withComponentInputBinding`); a string in the URL, an Int in the schema. */
  readonly id = input.required<string>();

  private readonly query = computed(() => this.api.watchPost(Number(this.id())));
  protected readonly state = toSignal(
    toObservable(this.query).pipe(switchMap((query) => query.state)),
  );

  protected readonly comments = computed(() => [...(this.state()?.data?.comments ?? [])].reverse());

  protected refetch() {
    void this.query().refetch();
  }
}

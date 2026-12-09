import { Component, inject, input, output } from '@angular/core';
import { BlogApi, type PostComment } from '../blog-api';

@Component({
  selector: 'app-comment',
  templateUrl: './comment.html',
  styleUrl: './comment.css',
})
export class CommentComponent {
  private readonly api = inject(BlogApi);

  readonly comment = input.required<PostComment>();
  readonly removed = output<void>();

  protected remove() {
    this.api.removeComment(this.comment().id).subscribe({
      next: () => this.removed.emit(),
      error: (error: unknown) => console.error('Could not remove the comment', error),
    });
  }
}

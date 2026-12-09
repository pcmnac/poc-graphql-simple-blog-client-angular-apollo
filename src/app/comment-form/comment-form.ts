import { Component, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BlogApi, type CommentInput } from '../blog-api';

@Component({
  selector: 'app-comment-form',
  imports: [ReactiveFormsModule],
  templateUrl: './comment-form.html',
  styleUrl: './comment-form.css',
})
export class CommentFormComponent {
  private readonly api = inject(BlogApi);

  readonly postId = input.required<number>();
  readonly added = output<void>();

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    email: ['', Validators.email],
    body: ['', [Validators.required, Validators.maxLength(5000)]],
  });

  protected submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, email, body } = this.form.getRawValue();
    // The email is optional in the schema: leave it out instead of sending an empty string.
    const comment: CommentInput = email ? { name, body, email } : { name, body };
    this.api.addComment(this.postId(), comment).subscribe({
      next: () => {
        this.form.reset();
        this.added.emit();
      },
      error: (error: unknown) => {
        alert('Error adding comment!');
        console.error(error);
      },
    });
  }
}

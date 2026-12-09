import type { Routes } from '@angular/router';
import { PostDetailComponent } from './post-detail/post-detail';
import { PostsComponent } from './posts/posts';

export const routes: Routes = [
  { path: '', redirectTo: '/posts', pathMatch: 'full' },
  { path: 'posts', component: PostsComponent },
  { path: 'post/:id', component: PostDetailComponent },
];

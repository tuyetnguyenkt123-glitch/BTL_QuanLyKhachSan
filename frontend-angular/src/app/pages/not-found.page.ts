import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Trang hiển thị khi người dùng vào đường dẫn không tồn tại.
 */
@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <div class="container py-5 text-center">
      <h1 class="display-1 fw-bold text-primary-custom">404</h1>
      <p class="lead">Trang bạn tìm không tồn tại.</p>
      <a routerLink="/" class="btn btn-primary">Về trang chủ</a>
    </div>
  `,
})
export class NotFoundPage {}

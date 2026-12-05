import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';

/**
 * Khung chung của TRANG QUẢN TRỊ:
 *   Menu bên trái (sidebar)  |  Thanh trên cùng + nội dung trang (<router-outlet>)
 */
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin-wrapper">
      <!-- ===== SIDEBAR ===== -->
      <aside class="admin-sidebar">
        <a routerLink="/admin" class="admin-brand"><i class="bi bi-brightness-high-fill me-2"></i>Sunrise Admin</a>
        <nav class="nav flex-column">
          <!-- exact: chỉ active khi đúng /admin, không active khi ở /admin/rooms -->
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="nav-link">
            <i class="bi bi-speedometer2 me-2"></i>Dashboard
          </a>
          <a routerLink="/admin/rooms" routerLinkActive="active" class="nav-link">
            <i class="bi bi-door-open me-2"></i>Quản lý phòng
          </a>
          <a routerLink="/admin/bookings" routerLinkActive="active" class="nav-link">
            <i class="bi bi-journal-check me-2"></i>Quản lý đặt phòng
          </a>
          <a routerLink="/admin/reviews" routerLinkActive="active" class="nav-link">
            <i class="bi bi-star me-2"></i>Đánh giá
          </a>
          <hr class="text-white-50" />
          <a routerLink="/" class="nav-link"><i class="bi bi-house me-2"></i>Xem website</a>
        </nav>
      </aside>

      <!-- ===== NỘI DUNG ===== -->
      <div class="admin-main">
        <header class="admin-topbar">
          <span class="text-muted">
            <i class="bi bi-person-badge me-1"></i>Xin chào, <strong>{{ auth.user()?.fullName }}</strong>
          </span>
          <button class="btn btn-sm btn-outline-danger" (click)="handleLogout()">
            <i class="bi bi-box-arrow-right me-1"></i>Đăng xuất
          </button>
        </header>
        <div class="admin-content">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
})
export class AdminLayoutComponent {
  readonly auth = inject(AuthService);
  private router = inject(Router);

  async handleLogout(): Promise<void> {
    await this.auth.logout();
    this.router.navigate(['/login']);
  }
}

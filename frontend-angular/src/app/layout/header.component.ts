import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { NotificationBellComponent } from '../shared/notification-bell.component';

/**
 * Thanh menu trên cùng.
 * - Chưa đăng nhập : hiện nút Đăng nhập, Đăng ký
 * - Đã đăng nhập   : hiện tên người dùng + menu thả xuống (+ chuông thông báo nếu là khách hàng)
 */
@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, NotificationBellComponent],
  template: `
    <nav class="navbar navbar-expand-lg bg-white shadow-sm sticky-top">
      <div class="container">
        <!-- Logo / tên khách sạn -->
        <a class="navbar-brand fw-bold text-primary-custom" routerLink="/">
          <i class="bi bi-brightness-high-fill me-2"></i>Sunrise Hotel
        </a>

        <!-- Nút 3 gạch hiện trên điện thoại -->
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainMenu">
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="mainMenu">
          <!-- routerLinkActive tự thêm class "active" cho trang đang mở -->
          <ul class="navbar-nav me-auto">
            <li class="nav-item">
              <a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Trang chủ</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/rooms" routerLinkActive="active">Phòng</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/booking-search" routerLinkActive="active">Tra cứu đơn</a>
            </li>
          </ul>

          <!-- Khu vực tài khoản -->
          @if (auth.user(); as user) {
            <div class="d-flex gap-2 align-items-center">
              <!-- Chuông thông báo chỉ dành cho khách hàng -->
              @if (user.role === 'CUSTOMER') {
                <app-notification-bell />
              }
              <div class="dropdown">
                <button class="btn btn-light dropdown-toggle" type="button" data-bs-toggle="dropdown">
                  <i class="bi bi-person-circle me-1"></i>{{ user.fullName }}
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                  @if (user.role === 'ADMIN') {
                    <li>
                      <a class="dropdown-item" routerLink="/admin"><i class="bi bi-speedometer2 me-2"></i>Trang quản trị</a>
                    </li>
                  } @else {
                    <li>
                      <a class="dropdown-item" routerLink="/my-bookings"><i class="bi bi-clock-history me-2"></i>Lịch sử đặt phòng</a>
                    </li>
                    <li>
                      <a class="dropdown-item" routerLink="/profile"><i class="bi bi-person me-2"></i>Thông tin cá nhân</a>
                    </li>
                  }
                  <li><hr class="dropdown-divider" /></li>
                  <li>
                    <button class="dropdown-item text-danger" (click)="handleLogout()">
                      <i class="bi bi-box-arrow-right me-2"></i>Đăng xuất
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          } @else {
            <div class="d-flex gap-2">
              <a class="btn btn-outline-primary" routerLink="/login">Đăng nhập</a>
              <a class="btn btn-primary" routerLink="/register">Đăng ký</a>
            </div>
          }
        </div>
      </div>
    </nav>
  `,
})
export class HeaderComponent {
  readonly auth = inject(AuthService);
  private router = inject(Router);

  async handleLogout(): Promise<void> {
    await this.auth.logout();
    this.router.navigate(['/']);
  }
}

import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { VnDateTimePipe } from '../core/format.pipes';
import { AppNotification, BookingStatus } from '../core/models';
import { NotificationService } from '../core/notification.service';

// Mỗi loại thông báo (= trạng thái mới của đơn) -> icon + màu
const TYPE_STYLE: Record<BookingStatus, { icon: string; color: string }> = {
  PENDING: { icon: 'bi-hourglass-split', color: 'warning' },
  CONFIRMED: { icon: 'bi-check-circle-fill', color: 'success' },
  CANCELLED: { icon: 'bi-x-circle-fill', color: 'danger' },
  COMPLETED: { icon: 'bi-flag-fill', color: 'primary' },
};

const POLL_INTERVAL = 15000; // 15 giây hỏi backend 1 lần xem có thông báo mới không

/**
 * CHUÔNG THÔNG BÁO của khách hàng (hiện trên Header).
 * - Số đỏ = số thông báo chưa đọc
 * - Bấm chuông -> danh sách thông báo; bấm 1 thông báo -> đánh dấu đã đọc + mở Lịch sử đặt phòng
 * - Có thông báo MỚI (VD: Admin vừa xác nhận đơn) -> hiện popup nhỏ góc phải màn hình
 */
@Component({
  selector: 'app-notification-bell',
  imports: [VnDateTimePipe],
  template: `
    <div class="dropdown">
      <button class="btn btn-light position-relative" type="button" data-bs-toggle="dropdown"
        data-bs-auto-close="outside" title="Thông báo">
        <i class="bi bi-bell"></i>
        @if (unread() > 0) {
          <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {{ unread() > 99 ? '99+' : unread() }}
          </span>
        }
      </button>

      <div class="dropdown-menu dropdown-menu-end p-0 notification-menu">
        <div class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
          <strong>Thông báo</strong>
          @if (unread() > 0) {
            <button class="btn btn-link btn-sm p-0" (click)="handleReadAll($event)">Đánh dấu tất cả đã đọc</button>
          }
        </div>

        @if (notifications().length === 0) {
          <div class="text-center text-muted small py-4">Chưa có thông báo nào</div>
        }

        <div class="notification-list">
          @for (n of notifications(); track n.id) {
            <button class="dropdown-item notification-item" [class.unread]="!n.read" (click)="handleClick(n)">
              <i class="bi me-2 mt-1" [class]="style(n).icon + ' text-' + style(n).color"></i>
              <div class="flex-grow-1">
                <div class="small text-wrap">{{ n.message }}</div>
                <div class="text-muted" style="font-size: 0.75rem">{{ n.createdAt | vnDateTime }}</div>
              </div>
              @if (!n.read) {
                <span class="unread-dot"></span>
              }
            </button>
          }
        </div>
      </div>
    </div>

    <!-- ===== POPUP THÔNG BÁO MỚI ===== -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1100">
      @for (n of toasts(); track n.id) {
        <div class="toast show" role="alert">
          <div class="toast-header">
            <i class="bi me-2" [class]="style(n).icon + ' text-' + style(n).color"></i>
            <strong class="me-auto">Sunrise Hotel</strong>
            <small class="text-muted">{{ n.createdAt | vnDateTime }}</small>
            <button type="button" class="btn-close" (click)="closeToast(n.id)"></button>
          </div>
          <div class="toast-body clickable" (click)="handleClick(n)">{{ n.message }}</div>
        </div>
      }
    </div>
  `,
})
export class NotificationBellComponent implements OnInit {
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  readonly notifications = signal<AppNotification[]>([]);
  readonly toasts = signal<AppNotification[]>([]);
  readonly unread = computed(() => this.notifications().filter((n) => !n.read).length);

  private lastSeenId: number | null = null; // id thông báo lớn nhất đã biết -> phát hiện thông báo mới

  ngOnInit(): void {
    this.load();
    const timer = setInterval(() => this.load(), POLL_INTERVAL);
    // Các trang khác (đặt phòng, hủy phòng) gọi notificationService.refresh() để chuông tải lại ngay
    const sub = this.notificationService.refresh$.subscribe(() => this.load());
    // Component bị hủy (đăng xuất, đổi layout) -> dừng hẹn giờ và hủy đăng ký
    this.destroyRef.onDestroy(() => {
      clearInterval(timer);
      sub.unsubscribe();
    });
  }

  style(n: AppNotification) {
    return TYPE_STYLE[n.type] || TYPE_STYLE.PENDING;
  }

  async load(): Promise<void> {
    try {
      const data = await this.notificationService.getNotifications();
      const maxId = data.length > 0 ? Math.max(...data.map((n) => n.id)) : 0;
      if (this.lastSeenId !== null) {
        // Thông báo mới xuất hiện sau lần tải trước -> hiện popup
        const fresh = data.filter((n) => n.id > this.lastSeenId! && !n.read);
        if (fresh.length > 0) {
          this.toasts.update((old) => [...fresh, ...old].slice(0, 3));
          fresh.forEach((n) => setTimeout(() => this.closeToast(n.id), 8000));
        }
      }
      this.lastSeenId = Math.max(maxId, this.lastSeenId || 0);
      this.notifications.set(data);
    } catch {
      // lỗi mạng tạm thời -> lần sau tải lại
    }
  }

  closeToast(id: number): void {
    this.toasts.update((old) => old.filter((t) => t.id !== id));
  }

  async handleClick(n: AppNotification): Promise<void> {
    if (!n.read) {
      try {
        await this.notificationService.markAsRead(n.id);
      } catch {
        // bỏ qua, vẫn chuyển trang
      }
      this.load();
    }
    this.closeToast(n.id);
    this.router.navigate(['/my-bookings']);
  }

  async handleReadAll(event: Event): Promise<void> {
    event.stopPropagation(); // không đóng dropdown
    await this.notificationService.markAllAsRead();
    this.load();
  }
}

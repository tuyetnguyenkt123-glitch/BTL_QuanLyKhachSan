import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../core/admin.service';
import { getErrorMessage } from '../../core/api';
import { PricePipe, VnDatePipe } from '../../core/format.pipes';
import { BOOKING_STATUS, formatPrice } from '../../core/format';
import { DashboardStatsResponse } from '../../core/dto';
import { Booking } from '../../core/models';

/**
 * DASHBOARD ADMIN: /admin
 * - 4 ô thống kê: Tổng phòng | Tổng booking | Khách hàng | Doanh thu
 * - Bảng 5 đơn đặt phòng mới nhất
 */
@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink, PricePipe, VnDatePipe],
  templateUrl: './dashboard.page.html',
})
export class DashboardPage implements OnInit {
  private adminService = inject(AdminService);

  readonly STATUS = BOOKING_STATUS;
  readonly stats = signal<DashboardStatsResponse | null>(null);
  readonly recentBookings = signal<Booking[]>([]);
  readonly error = signal('');

  // Dữ liệu cho 4 ô thống kê
  readonly cards = computed(() => {
    const s = this.stats();
    if (!s) return [];
    return [
      { title: 'Tổng phòng', value: s.totalRooms, sub: `${s.availableRooms} phòng đang hoạt động`, icon: 'bi-door-open', color: 'primary' },
      {
        title: 'Tổng booking', value: s.totalBookings,
        sub: `${s.pendingBookings} chờ xác nhận · ${s.confirmedBookings} đã xác nhận · ${s.completedBookings} hoàn thành · ${s.cancelledBookings} đã hủy`,
        icon: 'bi-journal-check', color: 'success',
      },
      { title: 'Khách hàng', value: s.totalCustomers, sub: 'tài khoản đã đăng ký', icon: 'bi-people', color: 'warning' },
      { title: 'Doanh thu', value: formatPrice(s.revenue), sub: 'từ các đơn đã xác nhận và hoàn thành', icon: 'bi-cash-coin', color: 'danger' },
    ];
  });

  async ngOnInit(): Promise<void> {
    try {
      // Gọi 2 API cùng lúc, đợi cả 2 xong
      const [stats, bookings] = await Promise.all([this.adminService.getStats(), this.adminService.getAllBookings()]);
      this.stats.set(stats);
      this.recentBookings.set(bookings.slice(0, 5)); // backend đã sắp xếp mới nhất trước
    } catch (err) {
      this.error.set(getErrorMessage(err));
    }
  }
}

import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../core/admin.service';
import { getErrorMessage } from '../../core/api';
import { DashboardStatsResponse } from '../../core/dto';
import { BOOKING_STATUS } from '../../core/format';
import { PricePipe, VnDatePipe } from '../../core/format.pipes';
import { Booking } from '../../core/models';
import { StatCardComponent } from '../../shared/stat-card.component';

/**
 * DASHBOARD ADMIN: /admin
 * - 4 ô thống kê: Tổng phòng | Tổng booking | Khách hàng | Doanh thu
 * - Bảng 5 đơn đặt phòng mới nhất
 */
@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink, PricePipe, VnDatePipe, StatCardComponent],
  templateUrl: './dashboard.page.html',
})
export class DashboardPage implements OnInit {
  private adminService = inject(AdminService);

  readonly STATUS = BOOKING_STATUS;
  readonly stats = signal<DashboardStatsResponse | null>(null);
  readonly recentBookings = signal<Booking[]>([]);
  readonly error = signal('');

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

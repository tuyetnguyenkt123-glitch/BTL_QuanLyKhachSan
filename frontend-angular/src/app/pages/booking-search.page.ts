import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { getErrorMessage } from '../core/api';
import { BookingService } from '../core/booking.service';
import { Booking } from '../core/models';
import { BookingInfoComponent } from '../shared/booking-info.component';

/**
 * TRANG TRA CỨU ĐƠN: /booking-search  (không cần đăng nhập)
 * Nhập mã đặt phòng -> gọi API GET /api/bookings/{code} -> hiển thị thông tin đơn.
 * Có thể mở sẵn bằng link /booking-search?code=BK... (dùng ở trang Lịch sử).
 */
@Component({
  selector: 'app-booking-search-page',
  imports: [FormsModule, BookingInfoComponent],
  templateUrl: './booking-search.page.html',
})
export class BookingSearchPage {
  private bookingService = inject(BookingService);
  private router = inject(Router);

  code = '';
  private codeInUrl = '';
  readonly booking = signal<Booking | null>(null);
  readonly error = signal('');
  readonly loading = signal(false);

  constructor() {
    // Nếu URL có sẵn ?code=... thì tự tra cứu khi mở trang / khi mã trên URL đổi
    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        this.codeInUrl = params.get('code') || '';
        if (this.codeInUrl) {
          this.code = this.codeInUrl;
          this.search(this.codeInUrl);
        }
      });
  }

  async search(value: string): Promise<void> {
    if (!value.trim()) {
      this.error.set('Vui lòng nhập mã đặt phòng');
      this.booking.set(null);
      return;
    }
    this.loading.set(true);
    this.error.set('');
    try {
      this.booking.set(await this.bookingService.getBookingByCode(value));
    } catch (err) {
      this.booking.set(null);
      this.error.set(getErrorMessage(err)); // VD: "Mã đặt phòng không tồn tại"
    } finally {
      this.loading.set(false);
    }
  }

  handleSubmit(): void {
    const value = this.code.trim().toUpperCase();
    if (value && value === this.codeInUrl) {
      this.search(value); // cùng mã cũ -> tra cứu lại
    } else if (value) {
      this.router.navigate([], { queryParams: { code: value } }); // đổi URL -> tự tra cứu
    } else {
      this.search('');
    }
  }
}

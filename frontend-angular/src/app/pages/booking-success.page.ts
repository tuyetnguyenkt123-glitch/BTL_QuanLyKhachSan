import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { getErrorMessage } from '../core/api';
import { BookingService } from '../core/booking.service';
import { Booking } from '../core/models';
import { BookingInfoComponent } from '../shared/booking-info.component';

/**
 * TRANG ĐẶT PHÒNG THÀNH CÔNG: /booking-success?code=BK20261116001
 * Lấy mã trên URL rồi gọi API tra cứu để hiển thị
 * (nhờ vậy bấm F5 vẫn xem lại được thông tin đơn).
 */
@Component({
  selector: 'app-booking-success-page',
  imports: [RouterLink, BookingInfoComponent],
  template: `
    @if (error()) {
      <div class="container py-5"><div class="alert alert-danger">{{ error() }}</div></div>
    } @else if (booking(); as booking) {
      <div class="container py-5">
        <div class="row justify-content-center">
          <div class="col-md-8 col-lg-6">
            <div class="card form-card">
              <div class="card-body p-4">
                <div class="text-center mb-4">
                  <i class="bi bi-check-circle-fill text-success" style="font-size: 4rem"></i>
                  <h3 class="fw-bold mt-2">ĐẶT PHÒNG THÀNH CÔNG</h3>
                </div>

                <div class="alert alert-warning text-center">
                  <i class="bi bi-hourglass-split me-1"></i>
                  Đơn đặt phòng <strong class="booking-code">{{ booking.bookingCode }}</strong> đã được đặt thành công,
                  vui lòng chờ <strong>Sunrise Hotel</strong> xác nhận.
                  <div class="small text-muted mt-1">
                    Bạn sẽ nhận được thông báo khi đơn được xác nhận. Vui lòng lưu lại mã đặt phòng để tra cứu.
                  </div>
                </div>

                <app-booking-info [booking]="booking" />

                <div class="d-flex gap-2 mt-4">
                  <a routerLink="/my-bookings" class="btn btn-primary flex-fill">
                    <i class="bi bi-clock-history me-1"></i>Xem lịch sử đặt phòng
                  </a>
                  <a routerLink="/" class="btn btn-outline-primary flex-fill">Về trang chủ</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    } @else {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    }
  `,
})
export class BookingSuccessPage implements OnInit {
  private bookingService = inject(BookingService);
  private code = inject(ActivatedRoute).snapshot.queryParamMap.get('code');

  readonly booking = signal<Booking | null>(null);
  readonly error = signal('');

  async ngOnInit(): Promise<void> {
    if (!this.code) {
      this.error.set('Không có mã đặt phòng');
      return;
    }
    try {
      this.booking.set(await this.bookingService.getBookingByCode(this.code));
    } catch (err) {
      this.error.set(getErrorMessage(err));
    }
  }
}

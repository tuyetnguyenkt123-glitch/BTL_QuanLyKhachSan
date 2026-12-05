import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { getErrorMessage } from '../core/api';
import { BookingService } from '../core/booking.service';
import { PricePipe, VnDatePipe } from '../core/format.pipes';
import { BOOKING_STATUS, canCustomerCancel } from '../core/format';
import { Booking } from '../core/models';
import { NotificationService } from '../core/notification.service';
import { ModalComponent } from '../shared/modal.component';
import { StarRatingComponent } from '../shared/star-rating.component';

/**
 * TRANG LỊCH SỬ ĐẶT PHÒNG: /my-bookings  (phải đăng nhập)
 * Gọi API GET /api/bookings/my-bookings -> backend lấy userId từ Session -> trả về đơn của người đó.
 *
 * Thao tác theo trạng thái đơn:
 *  - Chờ xác nhận / Đã xác nhận + trước ngày check-in -> [Hủy phòng]
 *  - Đã hủy / Hoàn thành                               -> [Đặt lại] (mở form đặt phòng với đúng phòng đó)
 *  - Hoàn thành, chưa đánh giá                         -> [Đánh giá]
 */
@Component({
  selector: 'app-my-bookings-page',
  imports: [FormsModule, RouterLink, PricePipe, VnDatePipe, ModalComponent, StarRatingComponent],
  templateUrl: './my-bookings.page.html',
})
export class MyBookingsPage implements OnInit {
  private bookingService = inject(BookingService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  readonly STATUS = BOOKING_STATUS;
  readonly canCancel = canCustomerCancel;

  readonly bookings = signal<Booking[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly message = signal('');

  // Đơn đang mở hộp thoại hủy / đánh giá (null = không mở)
  readonly cancelTarget = signal<Booking | null>(null);
  readonly reviewTarget = signal<Booking | null>(null);
  readonly rating = signal(5);
  comment = '';
  readonly modalError = signal('');
  readonly submitting = signal(false);

  ngOnInit(): void {
    this.loadBookings();
  }

  async loadBookings(): Promise<void> {
    try {
      this.bookings.set(await this.bookingService.getMyBookings());
    } catch (err) {
      this.error.set(getErrorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }

  canRebook(b: Booking): boolean {
    return b.status === 'CANCELLED' || b.status === 'COMPLETED';
  }

  canReview(b: Booking): boolean {
    return b.status === 'COMPLETED' && !b.review;
  }

  closeModals(): void {
    this.cancelTarget.set(null);
    this.reviewTarget.set(null);
    this.modalError.set('');
  }

  // ===== HỦY PHÒNG =====
  async handleConfirmCancel(): Promise<void> {
    const target = this.cancelTarget()!;
    this.submitting.set(true);
    this.modalError.set('');
    try {
      await this.bookingService.cancelMyBooking(target.id);
      this.message.set(`Đã hủy đơn ${target.bookingCode}`);
      this.closeModals();
      this.notificationService.refresh();
      this.loadBookings();
    } catch (err) {
      this.modalError.set(getErrorMessage(err));
    } finally {
      this.submitting.set(false);
    }
  }

  // ===== ĐẶT LẠI: mở form đặt phòng với phòng của đơn đang chọn =====
  handleRebook(b: Booking): void {
    this.router.navigate(['/booking'], { queryParams: { roomId: b.room.id, guests: b.numberOfGuests } });
  }

  // ===== ĐÁNH GIÁ =====
  openReview(b: Booking): void {
    this.rating.set(5);
    this.comment = '';
    this.modalError.set('');
    this.reviewTarget.set(b);
  }

  async handleSubmitReview(): Promise<void> {
    const target = this.reviewTarget()!;
    this.submitting.set(true);
    this.modalError.set('');
    try {
      await this.bookingService.reviewBooking(target.id, { rating: this.rating(), comment: this.comment });
      this.message.set(`Cảm ơn bạn đã đánh giá đơn ${target.bookingCode}!`);
      this.closeModals();
      this.loadBookings();
    } catch (err) {
      this.modalError.set(getErrorMessage(err));
    } finally {
      this.submitting.set(false);
    }
  }
}

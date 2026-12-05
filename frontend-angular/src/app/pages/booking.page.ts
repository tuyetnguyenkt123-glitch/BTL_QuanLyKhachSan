import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DateInputComponent } from '../shared/date-input.component';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { getErrorMessage, getImageUrl } from '../core/api';
import { AuthService } from '../core/auth.service';
import { BookingService } from '../core/booking.service';
import { PricePipe } from '../core/format.pipes';
import { addDays, countNights, toInputDate } from '../core/format';
import { Room } from '../core/models';
import { NotificationService } from '../core/notification.service';
import { RoomService } from '../core/room.service';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * TRANG ĐẶT PHÒNG: /booking?roomId=1&checkIn=...&checkOut=...&guests=2
 * (Chỉ vào được khi đã đăng nhập – được bảo vệ bởi roleGuard trong app.routes.ts)
 *
 * Luồng:
 *  1. Lấy thông tin phòng theo roomId
 *  2. Điền sẵn họ tên / SĐT / email từ tài khoản đang đăng nhập
 *  3. Mỗi khi đổi ngày -> tự kiểm tra phòng còn trống không
 *  4. Bấm "Xác nhận" -> gọi API tạo đơn (chờ xác nhận) -> chuyển sang trang thành công
 */
@Component({
  selector: 'app-booking-page',
  imports: [FormsModule, RouterLink, PricePipe, DateInputComponent],
  templateUrl: './booking.page.html',
})
export class BookingPage implements OnInit {
  private roomService = inject(RoomService);
  private bookingService = inject(BookingService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private params = inject(ActivatedRoute).snapshot.queryParamMap;
  private user = inject(AuthService).user()!;

  readonly room = signal<Room | null>(null);
  readonly loadError = signal('');

  // Thông tin khách (điền sẵn từ tài khoản)
  form = {
    guestName: this.user.fullName || '',
    guestPhone: this.user.phone || '',
    guestEmail: this.user.email || '',
  };
  // Ngày + số người là signal để tổng tiền tự tính lại khi đổi
  readonly checkIn = signal(this.params.get('checkIn') || addDays(0));
  readonly checkOut = signal(this.params.get('checkOut') || addDays(1));
  readonly numberOfGuests = signal(Number(this.params.get('guests')) || 1);

  // Kết quả kiểm tra phòng trống: null = chưa biết, true = còn trống, false = đã có người đặt
  readonly available = signal<boolean | null>(null);
  readonly checkMessage = signal('');

  readonly error = signal('');
  readonly submitting = signal(false);

  readonly today = toInputDate(new Date());
  readonly nights = computed(() => countNights(this.checkIn(), this.checkOut()));
  readonly imageUrl = computed(() => getImageUrl(this.room()?.image));

  // 1. Lấy thông tin phòng
  async ngOnInit(): Promise<void> {
    const roomId = this.params.get('roomId');
    if (!roomId) {
      this.loadError.set('Bạn chưa chọn phòng');
      return;
    }
    try {
      this.room.set(await this.roomService.getRoomById(roomId));
      this.checkAvailability();
    } catch (err) {
      this.loadError.set(getErrorMessage(err));
    }
  }

  // Gọi khi đổi ngày trên form
  onDateChange(field: 'checkIn' | 'checkOut', value: string): void {
    this[field].set(value);
    this.checkAvailability();
  }

  // 3. KIỂM TRA PHÒNG TRỐNG: gọi API tìm phòng trống rồi xem phòng đang đặt có nằm trong kết quả không
  async checkAvailability(): Promise<void> {
    const room = this.room();
    if (!room || room.status !== 'AVAILABLE' || this.nights() <= 0 || this.checkIn() < this.today) {
      this.available.set(null);
      this.checkMessage.set('');
      return;
    }
    this.checkMessage.set('Đang kiểm tra phòng trống...');
    try {
      const rooms = await this.roomService.searchAvailableRooms(this.checkIn(), this.checkOut(), 1);
      const isFree = rooms.some((r) => r.id === room.id);
      this.available.set(isFree);
      this.checkMessage.set(
        isFree ? 'Phòng còn trống trong thời gian này' : 'Phòng đã có người đặt trong thời gian này, vui lòng chọn ngày khác'
      );
    } catch (err) {
      this.available.set(null);
      this.checkMessage.set(getErrorMessage(err));
    }
  }

  // Kiểm tra dữ liệu trước khi gửi
  private validate(): string {
    const f = this.form;
    if (!f.guestName.trim() || !f.guestPhone.trim()) return 'Vui lòng nhập họ tên và số điện thoại';
    if (f.guestEmail && !EMAIL_REGEX.test(f.guestEmail.trim())) return 'Email không đúng định dạng';
    if (!this.checkIn() || !this.checkOut()) return 'Vui lòng chọn ngày check-in và check-out';
    if (this.checkIn() < this.today) return 'Ngày check-in không được ở quá khứ';
    if (this.nights() <= 0) return 'Ngày check-out phải sau check-in';
    if (this.numberOfGuests() < 1) return 'Số người phải lớn hơn 0';
    if (this.numberOfGuests() > this.room()!.capacity) return `Phòng này chứa tối đa ${this.room()!.capacity} người`;
    return '';
  }

  async handleSubmit(): Promise<void> {
    const message = this.validate();
    if (message) {
      this.error.set(message);
      return;
    }

    this.error.set('');
    this.submitting.set(true);
    try {
      // Gửi dữ liệu lên backend. Backend sẽ kiểm tra lại, tính tiền và sinh mã đặt phòng
      const booking = await this.bookingService.createBooking({
        roomId: this.room()!.id,
        checkIn: this.checkIn(),
        checkOut: this.checkOut(),
        numberOfGuests: this.numberOfGuests(),
        guestName: this.form.guestName,
        guestPhone: this.form.guestPhone,
        guestEmail: this.form.guestEmail || null,
      });
      this.notificationService.refresh(); // chuông thông báo hiện ngay "Đặt phòng thành công, chờ xác nhận"
      // Chuyển sang trang thành công, mang theo mã đặt phòng
      this.router.navigate(['/booking-success'], { queryParams: { code: booking.bookingCode } });
    } catch (err) {
      this.error.set(getErrorMessage(err)); // VD: "Phòng không còn trống trong khoảng thời gian đã chọn"
    } finally {
      this.submitting.set(false);
    }
  }
}

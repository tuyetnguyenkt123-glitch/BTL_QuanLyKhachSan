import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/admin.service';
import { getErrorMessage } from '../../core/api';
import { ConfirmService } from '../../core/confirm.service';
import { BOOKING_STATUS, toInputDate } from '../../core/format';
import { PricePipe, VnDatePipe } from '../../core/format.pipes';
import { Booking } from '../../core/models';
import { ModalComponent } from '../../shared/modal.component';

/**
 * QUẢN LÝ ĐẶT PHÒNG: /admin/bookings
 * - Xem tất cả đơn, tìm theo mã đặt phòng
 * - Chờ xác nhận : [Xác nhận] -> CONFIRMED | [Hủy] -> nhập lý do -> CANCELLED (gửi thông báo từ chối cho khách)
 * - Đã xác nhận  : [Hoàn thành] (chỉ hiện khi hôm nay >= ngày check-out) -> COMPLETED | [Hủy] -> nhập lý do -> CANCELLED
 * - Đã hủy       : [Xóa] (phòng đã được giải phóng, khách khác đặt được)
 * Mỗi lần đổi trạng thái, backend tự gửi thông báo cho khách hàng.
 */
@Component({
  selector: 'app-admin-bookings-page',
  imports: [FormsModule, PricePipe, VnDatePipe, ModalComponent],
  templateUrl: './admin-bookings.page.html',
})
export class AdminBookingsPage implements OnInit {
  private adminService = inject(AdminService);
  private confirmDialog = inject(ConfirmService);

  readonly STATUS = BOOKING_STATUS;
  readonly today = toInputDate(new Date());

  readonly bookings = signal<Booking[]>([]);
  readonly loading = signal(true);
  readonly message = signal('');
  readonly error = signal('');
  keyword = '';

  // Popup nhập lý do hủy
  readonly cancelTarget = signal<Booking | null>(null);
  reason = '';
  readonly reasonError = signal('');
  readonly submitting = signal(false);

  ngOnInit(): void {
    this.loadBookings('');
  }

  // Tải danh sách: có từ khóa -> tìm theo mã, không có -> lấy tất cả
  async loadBookings(code: string): Promise<void> {
    this.loading.set(true);
    try {
      const data = code.trim() ? await this.adminService.searchBookings(code) : await this.adminService.getAllBookings();
      this.bookings.set(data);
    } catch (err) {
      this.error.set(getErrorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }

  handleSearch(): void {
    this.message.set('');
    this.error.set('');
    this.loadBookings(this.keyword);
  }

  handleReset(): void {
    this.keyword = '';
    this.message.set('');
    this.error.set('');
    this.loadBookings('');
  }

  // Chạy 1 thao tác rồi tải lại danh sách
  private async runAction(action: () => Promise<unknown>, successText: string): Promise<void> {
    this.message.set('');
    this.error.set('');
    try {
      await action();
      this.message.set(successText);
      this.loadBookings(this.keyword);
    } catch (err) {
      this.error.set(getErrorMessage(err));
    }
  }

  // Nút [Xác nhận]
  async handleConfirm(b: Booking): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: 'Xác nhận đặt phòng',
      message: `Xác nhận đơn ${b.bookingCode} – phòng ${b.room.roomType} ${b.room.roomNumber} của khách ${b.guestName}?`,
      confirmText: 'Xác nhận',
      variant: 'success',
    });
    if (!ok) return;
    this.runAction(() => this.adminService.confirmBooking(b.id), `Đã xác nhận đơn ${b.bookingCode}`);
  }

  // Nút [Hoàn thành]
  async handleComplete(b: Booking): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: 'Hoàn thành đơn',
      message: `Đánh dấu đơn ${b.bookingCode} đã hoàn thành?`,
      confirmText: 'Hoàn thành',
    });
    if (!ok) return;
    this.runAction(() => this.adminService.completeBooking(b.id), `Đơn ${b.bookingCode} đã hoàn thành`);
  }

  // Nút [Xóa]
  async handleDelete(b: Booking): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: 'Xóa đơn',
      message: `Xóa vĩnh viễn đơn ${b.bookingCode}? Thao tác này không thể hoàn tác.`,
      confirmText: 'Xóa',
      variant: 'danger',
    });
    if (!ok) return;
    this.runAction(() => this.adminService.deleteBooking(b.id), `Đã xóa đơn ${b.bookingCode}`);
  }

  // Nút [Hủy] -> mở popup nhập lý do
  openCancel(b: Booking): void {
    this.reason = '';
    this.reasonError.set('');
    this.cancelTarget.set(b);
  }

  closeCancel(): void {
    if (!this.submitting()) this.cancelTarget.set(null);
  }

  async handleSubmitCancel(): Promise<void> {
    const target = this.cancelTarget()!;
    if (!this.reason.trim()) {
      this.reasonError.set('Vui lòng nhập lý do hủy');
      return;
    }
    this.submitting.set(true);
    this.reasonError.set('');
    this.message.set('');
    this.error.set('');
    try {
      await this.adminService.cancelBooking(target.id, this.reason.trim());
      this.message.set(`Đã hủy đơn ${target.bookingCode} và gửi thông báo cho khách hàng`);
      this.cancelTarget.set(null);
      this.loadBookings(this.keyword);
    } catch (err) {
      this.reasonError.set(getErrorMessage(err));
    } finally {
      this.submitting.set(false);
    }
  }
}

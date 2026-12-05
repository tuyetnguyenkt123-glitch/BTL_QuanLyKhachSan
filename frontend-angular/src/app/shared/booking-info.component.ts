import { Component, computed, input } from '@angular/core';
import { PricePipe, VnDatePipe } from '../core/format.pipes';
import { BOOKING_STATUS, countNights } from '../core/format';
import { Booking } from '../core/models';

/**
 * Bảng THÔNG TIN 1 ĐƠN ĐẶT PHÒNG.
 * Dùng chung cho: trang Đặt phòng thành công + trang Tra cứu đơn.
 */
@Component({
  selector: 'app-booking-info',
  imports: [PricePipe, VnDatePipe],
  template: `
    <table class="table mb-0">
      <tbody>
        <tr><th class="text-muted fw-normal w-40">Mã đặt phòng</th><td><strong class="booking-code">{{ booking().bookingCode }}</strong></td></tr>
        <tr><th class="text-muted fw-normal">Khách hàng</th><td>{{ booking().guestName }}</td></tr>
        <tr><th class="text-muted fw-normal">Số điện thoại</th><td>{{ booking().guestPhone }}</td></tr>
        <tr><th class="text-muted fw-normal">Email</th><td>{{ booking().guestEmail || '—' }}</td></tr>
        <tr><th class="text-muted fw-normal">Phòng</th><td>{{ booking().room.roomType }} {{ booking().room.roomNumber }}</td></tr>
        <tr><th class="text-muted fw-normal">Check-in</th><td>{{ booking().checkIn | vnDate }}</td></tr>
        <tr><th class="text-muted fw-normal">Check-out</th><td>{{ booking().checkOut | vnDate }}</td></tr>
        <tr><th class="text-muted fw-normal">Số đêm</th><td>{{ nights() }}</td></tr>
        <tr><th class="text-muted fw-normal">Số người</th><td>{{ booking().numberOfGuests }}</td></tr>
        <tr><th class="text-muted fw-normal">Tổng tiền</th><td><strong class="text-danger">{{ booking().totalPrice | price }}</strong></td></tr>
        <tr>
          <th class="text-muted fw-normal">Trạng thái</th>
          <td><span class="badge" [class]="'bg-' + status().color">{{ status().label }}</span></td>
        </tr>
        <!-- Đơn bị Sunrise Hotel từ chối / hủy -> hiện thêm lý do -->
        @if (booking().cancelReason) {
          <tr><th class="text-muted fw-normal">Lý do hủy</th><td class="text-danger">{{ booking().cancelReason }}</td></tr>
        }
      </tbody>
    </table>
  `,
  styles: `.w-40 { width: 40%; }`,
})
export class BookingInfoComponent {
  readonly booking = input.required<Booking>();
  readonly status = computed(() => BOOKING_STATUS[this.booking().status]);
  readonly nights = computed(() => countNights(this.booking().checkIn, this.booking().checkOut));
}

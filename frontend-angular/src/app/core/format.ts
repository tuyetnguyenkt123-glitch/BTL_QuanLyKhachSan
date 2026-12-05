import { Booking, BookingStatus, RoomStatus } from './models';

/**
 * Các hàm tiện ích định dạng dữ liệu để hiển thị.
 */

// 1200000 -> "1.200.000 VNĐ"
export function formatPrice(value: number): string {
  return new Intl.NumberFormat('vi-VN').format(value) + ' VNĐ';
}

// "2026-11-20" -> "20/11/2026"
export function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  const [year, month, day] = value.substring(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

// "2026-11-20T15:30:00" -> "15:30 20/11/2026"
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '';
  return `${value.substring(11, 16)} ${formatDate(value)}`;
}

// Đổi đối tượng Date thành chuỗi "yyyy-MM-dd" (định dạng của ô <input type="date">)
export function toInputDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Ngày hôm nay + n ngày, dạng "yyyy-MM-dd"
export function addDays(n: number): string {
  const date = new Date();
  date.setDate(date.getDate() + n);
  return toInputDate(date);
}

// Số đêm giữa 2 ngày "yyyy-MM-dd"
export function countNights(checkIn: string, checkOut: string): number {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / oneDay);
}

// Trạng thái phòng -> chữ tiếng Việt + màu badge của Bootstrap
export const ROOM_STATUS: Record<RoomStatus, { label: string; color: string }> = {
  AVAILABLE: { label: 'Đang hoạt động', color: 'success' },
  MAINTENANCE: { label: 'Đang bảo trì', color: 'warning' },
  INACTIVE: { label: 'Ngừng kinh doanh', color: 'secondary' },
};

// Trạng thái đơn -> chữ tiếng Việt + màu badge
export const BOOKING_STATUS: Record<BookingStatus, { label: string; color: string }> = {
  PENDING: { label: 'Chờ xác nhận', color: 'warning' },
  CONFIRMED: { label: 'Đã xác nhận', color: 'success' },
  CANCELLED: { label: 'Đã hủy', color: 'danger' },
  COMPLETED: { label: 'Hoàn thành', color: 'primary' },
};

// Khách được hủy khi đơn Chờ xác nhận / Đã xác nhận VÀ hôm nay còn trước ngày check-in
// (backend cũng kiểm tra lại đúng điều kiện này)
export function canCustomerCancel(booking: Booking): boolean {
  const today = toInputDate(new Date());
  return (booking.status === 'PENDING' || booking.status === 'CONFIRMED') && today < booking.checkIn;
}

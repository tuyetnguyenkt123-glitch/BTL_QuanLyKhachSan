/**
 * KIỂU DỮ LIỆU (interface) – mô tả đúng cấu trúc JSON mà backend Spring Boot trả về.
 * Nhờ có kiểu, TypeScript báo lỗi ngay khi gõ sai tên thuộc tính.
 */

export type Role = 'CUSTOMER' | 'ADMIN';
export type RoomStatus = 'AVAILABLE' | 'MAINTENANCE' | 'INACTIVE';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: Role;
  createdAt: string;
}

export interface Room {
  id: number;
  roomNumber: string;
  roomType: string;
  price: number;
  capacity: number;
  description: string | null;
  amenities: string | null;
  image: string | null;
  status: RoomStatus;
}

export interface Review {
  id: number;
  rating: number;
  comment: string | null;
  createdAt: string;
  booking?: Booking; // chỉ có khi Admin xem danh sách đánh giá
}

export interface Booking {
  id: number;
  bookingCode: string;
  room: Room;
  guestName: string;
  guestPhone: string;
  guestEmail: string | null;
  checkIn: string; // "yyyy-MM-dd"
  checkOut: string;
  numberOfGuests: number;
  totalPrice: number;
  status: BookingStatus;
  cancelReason: string | null;
  createdAt: string;
  review: Review | null;
}

export interface AppNotification {
  id: number;
  bookingCode: string | null;
  type: BookingStatus;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface Stats {
  totalRooms: number;
  availableRooms: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalCustomers: number;
  revenue: number;
}

// Dữ liệu gửi lên khi đặt phòng
export interface BookingRequest {
  roomId: number;
  checkIn: string;
  checkOut: string;
  numberOfGuests: number;
  guestName: string;
  guestPhone: string;
  guestEmail: string | null;
}

// Dữ liệu form thêm / sửa phòng
export interface RoomRequest {
  roomNumber: string;
  roomType: string;
  price: number;
  capacity: number;
  description: string;
  amenities: string;
  image: string;
  status: RoomStatus;
}

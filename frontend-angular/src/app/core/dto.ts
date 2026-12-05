import { RoomStatus } from './models';

/**
 * DTO – dữ liệu trao đổi với backend, khớp 1-1 với package `com.example.hotel.dto` bên Spring Boot.
 *   *Request  : frontend GỬI LÊN
 *   *Response : backend TRẢ VỀ (không phải entity)
 * Entity (User, Room, Booking...) nằm trong models.ts.
 */

// ===================== REQUEST =====================

// POST /api/auth/login
export interface LoginRequest {
  email: string;
  password: string;
}

// POST /api/auth/register
export interface RegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

// PUT /api/users/profile
export interface UpdateProfileRequest {
  fullName: string;
  phone: string;
}

// POST /api/rooms, PUT /api/rooms/{id}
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

// POST /api/bookings
export interface BookingRequest {
  roomId: number;
  checkIn: string; // "yyyy-MM-dd"
  checkOut: string;
  numberOfGuests: number;
  guestName: string;
  guestPhone: string;
  guestEmail: string | null;
}

// PUT /api/bookings/{id}/cancel (Admin hủy / từ chối đơn)
export interface CancelRequest {
  reason: string;
}

// POST /api/bookings/my-bookings/{id}/review
export interface ReviewRequest {
  rating: number; // 1..5
  comment: string;
}

// ===================== RESPONSE =====================

// Thông báo kết quả (đăng xuất, xóa...) và MỌI lỗi: { "message": "..." }
export interface MessageResponse {
  message: string;
}

// POST /api/rooms/upload -> { "url": "/uploads/abc.jpg" }
export interface UploadResponse {
  url: string;
}

// GET /api/admin/stats
export interface DashboardStatsResponse {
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

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from './api';
import { BookingRequest, ReviewRequest } from './dto';
import { Booking, Review } from './models';

/**
 * Các hàm gọi API ĐẶT PHÒNG (phía khách hàng).
 */
@Injectable({ providedIn: 'root' })
export class BookingService {
  private http = inject(HttpClient);

  // POST /api/bookings -> tạo đơn (trạng thái PENDING), trả về đơn vừa tạo (có bookingCode)
  createBooking(data: BookingRequest): Promise<Booking> {
    return firstValueFrom(this.http.post<Booking>(`${API_URL}/bookings`, data));
  }

  // GET /api/bookings/{bookingCode} -> tra cứu đơn theo mã
  getBookingByCode(code: string): Promise<Booking> {
    return firstValueFrom(this.http.get<Booking>(`${API_URL}/bookings/${encodeURIComponent(code.trim())}`));
  }

  // GET /api/bookings/my-bookings -> lịch sử đặt phòng của người đang đăng nhập
  getMyBookings(): Promise<Booking[]> {
    return firstValueFrom(this.http.get<Booking[]>(`${API_URL}/bookings/my-bookings`));
  }

  // PUT /api/bookings/my-bookings/{id}/cancel -> khách tự hủy đơn của mình
  cancelMyBooking(id: number): Promise<Booking> {
    return firstValueFrom(this.http.put<Booking>(`${API_URL}/bookings/my-bookings/${id}/cancel`, {}));
  }

  // POST /api/bookings/my-bookings/{id}/review -> đánh giá đơn đã hoàn thành
  reviewBooking(id: number, data: ReviewRequest): Promise<Review> {
    return firstValueFrom(this.http.post<Review>(`${API_URL}/bookings/my-bookings/${id}/review`, data));
  }
}

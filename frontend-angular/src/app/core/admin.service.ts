import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from './api';
import { CancelRequest, DashboardStatsResponse, MessageResponse, RoomRequest, UploadResponse } from './dto';
import { Booking, Review, Room } from './models';

/**
 * Các hàm gọi API chỉ dành cho ADMIN.
 * (Backend kiểm tra quyền trong AuthInterceptor: không phải ADMIN -> lỗi 403)
 */
@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);

  // ===================== DASHBOARD =====================

  // GET /api/admin/stats
  getStats(): Promise<DashboardStatsResponse> {
    return firstValueFrom(this.http.get<DashboardStatsResponse>(`${API_URL}/admin/stats`));
  }

  // ===================== QUẢN LÝ PHÒNG =====================

  // POST /api/rooms -> thêm phòng
  createRoom(room: RoomRequest): Promise<Room> {
    return firstValueFrom(this.http.post<Room>(`${API_URL}/rooms`, room));
  }

  // PUT /api/rooms/{id} -> sửa phòng
  updateRoom(id: number | string, room: RoomRequest): Promise<Room> {
    return firstValueFrom(this.http.put<Room>(`${API_URL}/rooms/${id}`, room));
  }

  // DELETE /api/rooms/{id} -> xóa hoặc chuyển sang ngừng kinh doanh, trả về MessageResponse
  deleteRoom(id: number): Promise<MessageResponse> {
    return firstValueFrom(this.http.delete<MessageResponse>(`${API_URL}/rooms/${id}`));
  }

  // POST /api/rooms/upload -> upload ảnh, trả về UploadResponse { url: "/uploads/abc.jpg" }
  // FormData: cách gửi file lên server (giống form có <input type="file">)
  uploadImage(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file); // tên "file" phải trùng @RequestParam("file") ở backend
    return firstValueFrom(this.http.post<UploadResponse>(`${API_URL}/rooms/upload`, formData));
  }

  // ===================== QUẢN LÝ ĐƠN =====================

  // GET /api/bookings -> tất cả đơn
  getAllBookings(): Promise<Booking[]> {
    return firstValueFrom(this.http.get<Booking[]>(`${API_URL}/bookings`));
  }

  // GET /api/bookings/search?code=... -> tìm đơn theo mã
  searchBookings(code: string): Promise<Booking[]> {
    return firstValueFrom(this.http.get<Booking[]>(`${API_URL}/bookings/search`, { params: { code } }));
  }

  // PUT /api/bookings/{id}/confirm -> xác nhận đơn đang chờ
  confirmBooking(id: number): Promise<Booking> {
    return firstValueFrom(this.http.put<Booking>(`${API_URL}/bookings/${id}/confirm`, {}));
  }

  // PUT /api/bookings/{id}/cancel -> hủy / từ chối đơn, bắt buộc có lý do (gửi thông báo cho khách)
  cancelBooking(id: number, reason: string): Promise<Booking> {
    const body: CancelRequest = { reason };
    return firstValueFrom(this.http.put<Booking>(`${API_URL}/bookings/${id}/cancel`, body));
  }

  // PUT /api/bookings/{id}/complete -> đánh dấu hoàn thành
  completeBooking(id: number): Promise<Booking> {
    return firstValueFrom(this.http.put<Booking>(`${API_URL}/bookings/${id}/complete`, {}));
  }

  // DELETE /api/bookings/{id} -> xóa đơn (chỉ đơn đã hủy)
  deleteBooking(id: number): Promise<MessageResponse> {
    return firstValueFrom(this.http.delete<MessageResponse>(`${API_URL}/bookings/${id}`));
  }

  // ===================== ĐÁNH GIÁ =====================

  // GET /api/admin/reviews -> tất cả đánh giá của khách hàng
  getAllReviews(): Promise<Review[]> {
    return firstValueFrom(this.http.get<Review[]>(`${API_URL}/admin/reviews`));
  }
}

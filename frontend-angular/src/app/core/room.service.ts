import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from './api';
import { Room } from './models';

/**
 * Các hàm gọi API PHÒNG.
 */
@Injectable({ providedIn: 'root' })
export class RoomService {
  private http = inject(HttpClient);

  // GET /api/rooms -> danh sách phòng
  getAllRooms(): Promise<Room[]> {
    return firstValueFrom(this.http.get<Room[]>(`${API_URL}/rooms`));
  }

  // GET /api/rooms/featured?limit=3 -> phòng nổi bật (được đặt nhiều nhất)
  getFeaturedRooms(limit = 3): Promise<Room[]> {
    return firstValueFrom(this.http.get<Room[]>(`${API_URL}/rooms/featured`, { params: { limit } }));
  }

  // GET /api/rooms/{id} -> chi tiết 1 phòng
  getRoomById(id: number | string): Promise<Room> {
    return firstValueFrom(this.http.get<Room>(`${API_URL}/rooms/${id}`));
  }

  // GET /api/rooms/available?checkIn=...&checkOut=...&guests=... -> phòng còn trống
  searchAvailableRooms(checkIn: string, checkOut: string, guests: number | string): Promise<Room[]> {
    return firstValueFrom(
      this.http.get<Room[]>(`${API_URL}/rooms/available`, { params: { checkIn, checkOut, guests } })
    );
  }
}

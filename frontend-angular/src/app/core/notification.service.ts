import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Subject, firstValueFrom } from 'rxjs';
import { API_URL } from './api';
import { MessageResponse } from './dto';
import { AppNotification } from './models';

/**
 * Các hàm gọi API THÔNG BÁO của khách hàng.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);

  // Các trang khác (đặt phòng, hủy phòng) gọi refresh() để chuông thông báo tải lại ngay
  readonly refresh$ = new Subject<void>();

  refresh(): void {
    this.refresh$.next();
  }

  // GET /api/notifications -> danh sách thông báo, mới nhất lên đầu
  getNotifications(): Promise<AppNotification[]> {
    return firstValueFrom(this.http.get<AppNotification[]>(`${API_URL}/notifications`));
  }

  // PUT /api/notifications/{id}/read -> đánh dấu 1 thông báo đã đọc
  markAsRead(id: number): Promise<AppNotification> {
    return firstValueFrom(this.http.put<AppNotification>(`${API_URL}/notifications/${id}/read`, {}));
  }

  // PUT /api/notifications/read-all -> đánh dấu tất cả đã đọc
  markAllAsRead(): Promise<MessageResponse> {
    return firstValueFrom(this.http.put<MessageResponse>(`${API_URL}/notifications/read-all`, {}));
  }
}

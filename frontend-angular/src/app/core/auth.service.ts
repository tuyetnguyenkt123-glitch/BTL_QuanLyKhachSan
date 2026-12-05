import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from './api';
import { LoginRequest, MessageResponse, RegisterRequest } from './dto';
import { User } from './models';

/**
 * AUTH SERVICE: nơi lưu "ai đang đăng nhập" để MỌI component đều đọc được.
 *   user()          -> null = chưa đăng nhập
 *   user()?.role    -> 'ADMIN' / 'CUSTOMER'
 * user là SIGNAL: giá trị đổi thì mọi chỗ đang hiển thị nó tự cập nhật.
 *
 * providedIn: 'root' -> Angular chỉ tạo 1 đối tượng dùng chung cho cả ứng dụng (singleton).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  // Đọc user đã lưu trong localStorage (để F5 trang không bị mất trạng thái đăng nhập)
  readonly user = signal<User | null>(this.loadUserFromStorage());
  readonly isAdmin = computed(() => this.user()?.role === 'ADMIN');
  readonly isCustomer = computed(() => this.user()?.role === 'CUSTOMER');

  private loadUserFromStorage(): User | null {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }

  // Lưu user vào signal + localStorage (null = xóa)
  saveUser(data: User | null): void {
    this.user.set(data);
    if (data) {
      localStorage.setItem('user', JSON.stringify(data));
    } else {
      localStorage.removeItem('user');
    }
  }

  // Khi mở web: hỏi backend xem phiên đăng nhập còn hiệu lực không
  // (VD: backend vừa khởi động lại thì Session cũ mất -> phải xóa user ở frontend)
  verifySession(): void {
    if (!this.user()) return;
    this.http.get<User>(`${API_URL}/auth/me`).subscribe({
      next: (data) => this.saveUser(data),
      error: () => this.saveUser(null),
    });
  }

  // POST /api/auth/login -> trả về thông tin user
  async login(email: string, password: string): Promise<User> {
    const body: LoginRequest = { email, password };
    const data = await firstValueFrom(this.http.post<User>(`${API_URL}/auth/login`, body));
    this.saveUser(data);
    return data;
  }

  // POST /api/auth/register
  register(data: RegisterRequest): Promise<User> {
    return firstValueFrom(this.http.post<User>(`${API_URL}/auth/register`, data));
  }

  // POST /api/auth/logout rồi xóa user
  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post<MessageResponse>(`${API_URL}/auth/logout`, {}));
    } catch {
      // phiên đã hết hạn sẵn thì bỏ qua lỗi
    }
    this.saveUser(null);
  }
}

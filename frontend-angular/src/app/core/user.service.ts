import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from './api';
import { MessageResponse, UpdateProfileRequest } from './dto';
import { User } from './models';

/**
 * Các hàm gọi API THÔNG TIN CÁ NHÂN.
 * Backend tự biết là ai nhờ Session, nên không cần gửi id.
 */
@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);

  // GET /api/users/profile
  getProfile(): Promise<User> {
    return firstValueFrom(this.http.get<User>(`${API_URL}/users/profile`));
  }

  // PUT /api/users/profile -> data = { fullName, phone }
  updateProfile(data: UpdateProfileRequest): Promise<User> {
    return firstValueFrom(this.http.put<User>(`${API_URL}/users/profile`, data));
  }

  // DELETE /api/users/profile -> xóa tài khoản của chính mình
  deleteAccount(): Promise<MessageResponse> {
    return firstValueFrom(this.http.delete<MessageResponse>(`${API_URL}/users/profile`));
  }
}

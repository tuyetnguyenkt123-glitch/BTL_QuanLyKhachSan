import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UpdateProfileRequest } from '../core/dto';
import { getErrorMessage } from '../core/api';
import { AuthService } from '../core/auth.service';
import { ConfirmService } from '../core/confirm.service';
import { VnDatePipe } from '../core/format.pipes';
import { User } from '../core/models';
import { UserService } from '../core/user.service';

/**
 * TRANG THÔNG TIN CÁ NHÂN: /profile  (phải đăng nhập)
 * - Cập nhật họ tên, số điện thoại (email dùng để đăng nhập nên không sửa)
 * - Xóa tài khoản (backend chặn nếu còn đơn đặt phòng chưa hoàn thành)
 */
@Component({
  selector: 'app-profile-page',
  imports: [FormsModule, VnDatePipe],
  templateUrl: './profile.page.html',
})
export class ProfilePage implements OnInit {
  private userService = inject(UserService);
  private auth = inject(AuthService);
  private confirmDialog = inject(ConfirmService);
  private router = inject(Router);

  readonly profile = signal<User | null>(null);
  form: UpdateProfileRequest = { fullName: '', phone: '' };
  readonly message = signal('');
  readonly error = signal('');
  readonly saving = signal(false);

  // Lấy thông tin mới nhất từ backend khi mở trang
  async ngOnInit(): Promise<void> {
    try {
      const data = await this.userService.getProfile();
      this.form = { fullName: data.fullName, phone: data.phone || '' };
      this.profile.set(data);
    } catch (err) {
      this.error.set(getErrorMessage(err));
    }
  }

  // Nút [Cập nhật]
  async handleUpdate(): Promise<void> {
    this.message.set('');
    if (!this.form.fullName.trim() || !this.form.phone.trim()) {
      this.error.set('Họ tên và số điện thoại không được để trống');
      return;
    }

    this.error.set('');
    this.saving.set(true);
    try {
      const updated = await this.userService.updateProfile(this.form);
      this.profile.set(updated);
      this.auth.saveUser(updated); // cập nhật luôn tên hiển thị trên Header
      this.message.set('Cập nhật thông tin thành công');
    } catch (err) {
      this.error.set(getErrorMessage(err));
    } finally {
      this.saving.set(false);
    }
  }

  // Nút [Xóa tài khoản]
  async handleDelete(): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: 'Xóa tài khoản',
      message: 'Bạn chắc chắn muốn xóa tài khoản? Thao tác này không thể hoàn tác.',
      confirmText: 'Xóa tài khoản',
      variant: 'danger',
    });
    if (!ok) return;

    this.message.set('');
    this.error.set('');
    try {
      await this.userService.deleteAccount();
      await this.confirmDialog.confirm({
        title: 'Thông báo',
        message: 'Tài khoản của bạn đã được xóa.',
        confirmText: 'Đóng',
        cancelText: null,
      });
      this.auth.saveUser(null); // xóa trạng thái đăng nhập ở frontend
      this.router.navigate(['/']);
    } catch (err) {
      this.error.set(getErrorMessage(err)); // VD: "Bạn còn đơn đặt phòng chưa hoàn thành..."
    }
  }
}

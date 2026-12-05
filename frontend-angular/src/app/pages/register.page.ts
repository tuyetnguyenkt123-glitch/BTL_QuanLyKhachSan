import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { getErrorMessage } from '../core/api';
import { AuthService } from '../core/auth.service';

// Biểu thức kiểm tra email đơn giản: có dạng abc@xyz.com
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * TRANG ĐĂNG KÝ
 * Luồng: nhập form -> kiểm tra dữ liệu -> gọi API /auth/register -> chuyển sang trang đăng nhập
 */
@Component({
  selector: 'app-register-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.page.html',
})
export class RegisterPage {
  private auth = inject(AuthService);
  private router = inject(Router);

  // Gom tất cả ô nhập vào 1 object cho gọn
  form = { fullName: '', email: '', phone: '', password: '', confirmPassword: '' };
  readonly error = signal('');
  readonly loading = signal(false);

  // Kiểm tra dữ liệu, trả về câu lỗi (hoặc chuỗi rỗng nếu hợp lệ)
  private validate(): string {
    const f = this.form;
    if (!f.fullName.trim() || !f.email.trim() || !f.phone.trim() || !f.password) {
      return 'Vui lòng nhập đầy đủ thông tin';
    }
    if (!EMAIL_REGEX.test(f.email.trim())) return 'Email không đúng định dạng';
    if (f.password.length < 6) return 'Mật khẩu phải có ít nhất 6 ký tự';
    if (f.password !== f.confirmPassword) return 'Mật khẩu nhập lại không khớp';
    return '';
  }

  async handleSubmit(): Promise<void> {
    const message = this.validate();
    if (message) {
      this.error.set(message);
      return;
    }

    this.error.set('');
    this.loading.set(true);
    try {
      const { fullName, email, phone, password } = this.form;
      await this.auth.register({ fullName, email, phone, password });
      // Gửi kèm thông báo sang trang đăng nhập
      this.router.navigate(['/login'], { state: { message: 'Đăng ký thành công! Vui lòng đăng nhập.' } });
    } catch (err) {
      this.error.set(getErrorMessage(err)); // VD: "Email đã tồn tại"
    } finally {
      this.loading.set(false);
    }
  }
}

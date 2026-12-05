import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { getErrorMessage } from '../core/api';
import { AuthService } from '../core/auth.service';

/**
 * TRANG ĐĂNG NHẬP
 * Luồng: nhập email + mật khẩu -> gọi API /auth/login -> lưu user -> chuyển trang
 *   - Có tham số ?redirect=... (bị chuyển đến từ trang cần đăng nhập) -> quay lại trang đó
 *   - ADMIN    -> /admin
 *   - CUSTOMER -> trang chủ
 */
@Component({
  selector: 'app-login-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.page.html',
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  email = '';
  password = '';
  readonly error = signal('');
  readonly loading = signal(false);

  // Thông báo do trang Đăng ký gửi sang (VD: "Đăng ký thành công")
  readonly successMessage: string = history.state?.message || '';
  readonly redirect = this.route.snapshot.queryParamMap.get('redirect');

  async handleSubmit(): Promise<void> {
    if (!this.email.trim() || !this.password) {
      this.error.set('Vui lòng nhập email và mật khẩu');
      return;
    }

    this.error.set('');
    this.loading.set(true);
    try {
      const user = await this.auth.login(this.email, this.password);
      if (this.redirect) {
        this.router.navigateByUrl(this.redirect);
      } else if (user.role === 'ADMIN') {
        this.router.navigate(['/admin']);
      } else {
        this.router.navigate(['/']);
      }
    } catch (err) {
      this.error.set(getErrorMessage(err)); // VD: "Tài khoản hoặc mật khẩu không chính xác"
    } finally {
      this.loading.set(false);
    }
  }
}

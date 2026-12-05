import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { Role } from './models';

/**
 * GUARD bảo vệ các trang cần đăng nhập (thay cho PrivateRoute của bản React).
 *
 * Cách dùng trong app.routes.ts:
 *   { path: 'my-bookings', component: ..., canActivate: [roleGuard('CUSTOMER')] }
 *   { path: 'admin', component: ..., canActivate: [roleGuard('ADMIN')] }
 *
 * - Chưa đăng nhập -> chuyển tới /login?redirect=<trang đang muốn vào>
 * - Sai vai trò    -> chuyển về trang chủ
 *
 * Lưu ý: đây chỉ là chặn ở giao diện. Backend (AuthInterceptor) mới là nơi kiểm tra quyền thật sự.
 */
export function roleGuard(role?: Role): CanActivateFn {
  return (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.user();

    if (!user) {
      return router.createUrlTree(['/login'], { queryParams: { redirect: state.url } });
    }
    if (role && user.role !== role) {
      return router.createUrlTree(['/']);
    }
    return true;
  };
}

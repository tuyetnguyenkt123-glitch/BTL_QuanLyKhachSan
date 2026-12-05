import { HttpInterceptorFn } from '@angular/common/http';

/**
 * INTERCEPTOR: chạy trước MỌI request HttpClient gửi đi.
 * Bật withCredentials để trình duyệt gửi kèm cookie JSESSIONID
 * -> backend (Session) biết ai đang đăng nhập.
 */
export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req.clone({ withCredentials: true }));
};

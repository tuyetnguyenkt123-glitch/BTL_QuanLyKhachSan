import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { AuthService } from './core/auth.service';
import { credentialsInterceptor } from './core/credentials.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // HttpClient + interceptor gửi kèm cookie phiên đăng nhập (JSESSIONID)
    provideHttpClient(withInterceptors([credentialsInterceptor])),
    // Trước khi hiển thị app: hỏi backend xem phiên đăng nhập còn hiệu lực không
    provideAppInitializer(() => inject(AuthService).verifySession()),
  ],
};

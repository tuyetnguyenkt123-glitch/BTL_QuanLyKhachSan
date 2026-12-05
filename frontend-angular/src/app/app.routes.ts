import { Routes } from '@angular/router';
import { roleGuard } from './core/auth.guard';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { LayoutComponent } from './layout/layout.component';
import { AdminBookingsPage } from './pages/admin/admin-bookings.page';
import { AdminReviewsPage } from './pages/admin/admin-reviews.page';
import { AdminRoomsPage } from './pages/admin/admin-rooms.page';
import { DashboardPage } from './pages/admin/dashboard.page';
import { RoomFormPage } from './pages/admin/room-form.page';
import { BookingSearchPage } from './pages/booking-search.page';
import { BookingSuccessPage } from './pages/booking-success.page';
import { BookingPage } from './pages/booking.page';
import { HomePage } from './pages/home.page';
import { LoginPage } from './pages/login.page';
import { MyBookingsPage } from './pages/my-bookings.page';
import { NotFoundPage } from './pages/not-found.page';
import { ProfilePage } from './pages/profile.page';
import { RegisterPage } from './pages/register.page';
import { RoomDetailPage } from './pages/room-detail.page';
import { RoomListPage } from './pages/room-list.page';

/**
 * BẢNG ĐỊNH TUYẾN: URL -> trang
 * - Khu khách hàng: dùng LayoutComponent (Header + Footer)
 * - Khu quản trị /admin: dùng AdminLayoutComponent (menu bên trái), chỉ ADMIN vào được
 */
export const routes: Routes = [
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [roleGuard('ADMIN')],
    children: [
      { path: '', component: DashboardPage, title: 'Dashboard - Sunrise Hotel' },
      { path: 'rooms', component: AdminRoomsPage, title: 'Quản lý phòng - Sunrise Hotel' },
      { path: 'rooms/add', component: RoomFormPage, title: 'Thêm phòng - Sunrise Hotel' },
      { path: 'rooms/edit/:id', component: RoomFormPage, title: 'Sửa phòng - Sunrise Hotel' },
      { path: 'bookings', component: AdminBookingsPage, title: 'Quản lý đặt phòng - Sunrise Hotel' },
      { path: 'reviews', component: AdminReviewsPage, title: 'Đánh giá - Sunrise Hotel' },
    ],
  },
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', component: HomePage },
      { path: 'login', component: LoginPage },
      { path: 'register', component: RegisterPage },
      { path: 'rooms', component: RoomListPage },
      { path: 'rooms/:id', component: RoomDetailPage },
      { path: 'booking-search', component: BookingSearchPage },
      // Các trang chỉ dành cho khách hàng đã đăng nhập
      { path: 'booking', component: BookingPage, canActivate: [roleGuard('CUSTOMER')] },
      { path: 'booking-success', component: BookingSuccessPage, canActivate: [roleGuard('CUSTOMER')] },
      { path: 'my-bookings', component: MyBookingsPage, canActivate: [roleGuard('CUSTOMER')] },
      { path: 'profile', component: ProfilePage, canActivate: [roleGuard('CUSTOMER')] },
      { path: '**', component: NotFoundPage },
    ],
  },
];

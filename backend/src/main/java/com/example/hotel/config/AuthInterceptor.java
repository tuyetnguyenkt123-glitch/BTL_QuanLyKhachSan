package com.example.hotel.config;

import com.example.hotel.exception.AppException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * "Người gác cổng" – chạy TRƯỚC mọi request vào /api/**
 *
 * Mỗi API thuộc 1 trong 3 loại:
 *   - PUBLIC : ai cũng gọi được (xem phòng, tìm phòng, tra cứu đơn, đăng ký, đăng nhập)
 *   - LOGIN  : phải đăng nhập (đặt phòng, lịch sử, thông tin cá nhân)
 *   - ADMIN  : phải đăng nhập bằng tài khoản ADMIN (quản lý phòng, quản lý đơn, dashboard)
 *
 * Khi đăng nhập thành công, AuthController lưu userId và role vào Session.
 * Interceptor chỉ cần đọc Session ra để biết người gọi là ai.
 */
@Component
public class AuthInterceptor implements HandlerInterceptor {

    // Tên các thuộc tính lưu trong Session (dùng chung ở các Controller)
    public static final String SESSION_USER_ID = "userId";
    public static final String SESSION_ROLE = "role";

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String method = request.getMethod(); // GET, POST, PUT, DELETE
        String path = request.getRequestURI(); // VD: /api/rooms/1

        // Request OPTIONS là request "hỏi trước" của trình duyệt (CORS) -> cho qua
        if (method.equals("OPTIONS")) {
            return true;
        }

        HttpSession session = request.getSession(false); // false = không tạo session mới
        Object userId = (session != null) ? session.getAttribute(SESSION_USER_ID) : null;
        Object role = (session != null) ? session.getAttribute(SESSION_ROLE) : null;

        if (isAdminApi(method, path)) {
            if (userId == null) {
                throw new AppException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
            }
            if (!"ADMIN".equals(role)) {
                throw new AppException(HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập chức năng này");
            }
        } else if (isLoginApi(method, path)) {
            if (userId == null) {
                throw new AppException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
            }
            // Đặt / hủy / đánh giá phòng là chức năng của khách hàng -> chặn tài khoản ADMIN
            if (isBookingApi(method, path) && "ADMIN".equals(role)) {
                throw new AppException(HttpStatus.FORBIDDEN, "Chức năng này chỉ dành cho khách hàng");
            }
        }
        return true; // cho request đi tiếp vào Controller
    }

    // Các API chỉ ADMIN được gọi
    private boolean isAdminApi(String method, String path) {
        // Dashboard
        if (path.startsWith("/api/admin")) return true;

        // Thêm / sửa / xóa / upload ảnh phòng
        if (path.startsWith("/api/rooms") && !method.equals("GET")) return true;

        // Quản lý đơn (trừ /api/bookings/my-bookings/... là API của khách)
        if (path.startsWith(MY_BOOKINGS)) return false;
        if (method.equals("GET") && path.equals("/api/bookings")) return true;          // xem tất cả đơn
        if (method.equals("GET") && path.equals("/api/bookings/search")) return true;   // tìm đơn
        if (method.equals("PUT") && path.startsWith("/api/bookings/")) return true;     // xác nhận / hủy / hoàn thành
        if (method.equals("DELETE") && path.startsWith("/api/bookings/")) return true;  // xóa đơn

        return false;
    }

    private static final String MY_BOOKINGS = "/api/bookings/my-bookings";

    // API đặt phòng / hủy / đánh giá đơn của mình (chỉ CUSTOMER được gọi)
    private boolean isBookingApi(String method, String path) {
        if (method.equals("POST") && path.equals("/api/bookings")) return true;
        return !method.equals("GET") && path.startsWith(MY_BOOKINGS + "/");
    }

    // Các API chỉ cần đăng nhập (CUSTOMER hoặc ADMIN đều được)
    private boolean isLoginApi(String method, String path) {
        if (path.startsWith("/api/users")) return true;                                     // thông tin cá nhân
        if (path.equals("/api/auth/me") || path.equals("/api/auth/logout")) return true;
        if (method.equals("POST") && path.equals("/api/bookings")) return true;            // đặt phòng
        if (path.startsWith(MY_BOOKINGS)) return true;                                     // lịch sử, hủy, đánh giá
        if (path.startsWith("/api/notifications")) return true;                            // thông báo
        return false;
    }
}

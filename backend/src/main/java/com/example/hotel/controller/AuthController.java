package com.example.hotel.controller;

import com.example.hotel.config.AuthInterceptor;
import com.example.hotel.dto.LoginRequest;
import com.example.hotel.dto.MessageResponse;
import com.example.hotel.dto.RegisterRequest;
import com.example.hotel.entity.User;
import com.example.hotel.service.AuthService;
import com.example.hotel.service.UserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;


/**
 * API ĐĂNG KÝ / ĐĂNG NHẬP / ĐĂNG XUẤT
 * Đường dẫn gốc: /api/auth
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserService userService;

    // POST /api/auth/register  – Đăng ký
    // @Valid: kiểm tra các điều kiện @NotBlank, @Email... trong RegisterRequest
    @PostMapping("/register")
    public User register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    // POST /api/auth/login  – Đăng nhập
    @PostMapping("/login")
    public User login(@Valid @RequestBody LoginRequest request, HttpSession session) {
        User user = authService.login(request);

        // Lưu thông tin đăng nhập vào Session.
        // Spring tự gửi cookie JSESSIONID về trình duyệt, các request sau trình duyệt tự gửi lại cookie này.
        session.setAttribute(AuthInterceptor.SESSION_USER_ID, user.getId());
        session.setAttribute(AuthInterceptor.SESSION_ROLE, user.getRole().name());

        return user; // password đã có @JsonIgnore nên không bị trả về
    }

    // POST /api/auth/logout  – Đăng xuất: hủy Session
    @PostMapping("/logout")
    public MessageResponse logout(HttpSession session) {
        session.invalidate();
        return new MessageResponse("Đăng xuất thành công");
    }

    // GET /api/auth/me  – Lấy user đang đăng nhập (frontend gọi khi tải lại trang)
    @GetMapping("/me")
    public User me(HttpSession session) {
        Long userId = (Long) session.getAttribute(AuthInterceptor.SESSION_USER_ID);
        return userService.getUserById(userId);
    }
}

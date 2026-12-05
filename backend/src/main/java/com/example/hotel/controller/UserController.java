package com.example.hotel.controller;

import com.example.hotel.config.AuthInterceptor;
import com.example.hotel.dto.MessageResponse;
import com.example.hotel.dto.UpdateProfileRequest;
import com.example.hotel.entity.User;
import com.example.hotel.service.UserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;


/**
 * API THÔNG TIN CÁ NHÂN (phải đăng nhập)
 * userId luôn lấy từ Session -> người dùng chỉ thao tác được trên tài khoản của chính mình.
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    // Lấy id của người đang đăng nhập từ Session
    private Long getCurrentUserId(HttpSession session) {
        return (Long) session.getAttribute(AuthInterceptor.SESSION_USER_ID);
    }

    // GET /api/users/profile  – Xem thông tin cá nhân
    @GetMapping("/profile")
    public User getProfile(HttpSession session) {
        return userService.getUserById(getCurrentUserId(session));
    }

    // PUT /api/users/profile  – Cập nhật thông tin cá nhân
    @PutMapping("/profile")
    public User updateProfile(@Valid @RequestBody UpdateProfileRequest request, HttpSession session) {
        return userService.updateProfile(getCurrentUserId(session), request);
    }

    // DELETE /api/users/profile  – Xóa tài khoản, xóa xong thì đăng xuất luôn
    @DeleteMapping("/profile")
    public MessageResponse deleteAccount(HttpSession session) {
        userService.deleteAccount(getCurrentUserId(session));
        session.invalidate();
        return new MessageResponse("Đã xóa tài khoản");
    }
}

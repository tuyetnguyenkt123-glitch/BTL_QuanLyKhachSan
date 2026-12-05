package com.example.hotel.service;

import com.example.hotel.dto.LoginRequest;
import com.example.hotel.dto.RegisterRequest;
import com.example.hotel.entity.Role;
import com.example.hotel.entity.User;
import com.example.hotel.exception.AppException;
import com.example.hotel.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

/**
 * Xử lý ĐĂNG KÝ và ĐĂNG NHẬP.
 */
@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    // Công cụ mã hóa mật khẩu BCrypt:
    //  - encode("123456")          -> "$2a$10$..." (mỗi lần ra chuỗi khác nhau)
    //  - matches("123456", "$2a$") -> true / false
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    /**
     * Đăng ký tài khoản khách hàng mới.
     */
    public User register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        // 1. Email không được trùng
        if (userRepository.existsByEmail(email)) {
            throw new AppException("Email đã tồn tại");
        }

        // 2. Tạo user mới, mật khẩu được MÃ HÓA trước khi lưu
        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPhone(request.getPhone().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.CUSTOMER); // người tự đăng ký luôn là CUSTOMER
        user.setCreatedAt(LocalDateTime.now());

        // 3. Lưu vào database (INSERT INTO users ...)
        return userRepository.save(user);
    }

    /**
     * Đăng nhập: kiểm tra email + mật khẩu, đúng thì trả về User.
     */
    public User login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        // Tìm user theo email, không có -> báo lỗi
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException("Tài khoản hoặc mật khẩu không chính xác"));

        // So sánh mật khẩu người dùng nhập với mật khẩu đã mã hóa trong DB
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException("Tài khoản hoặc mật khẩu không chính xác");
        }
        return user;
    }
}

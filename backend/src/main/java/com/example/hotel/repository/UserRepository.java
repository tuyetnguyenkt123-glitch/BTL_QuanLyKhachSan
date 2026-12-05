package com.example.hotel.repository;

import com.example.hotel.entity.Role;
import com.example.hotel.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repository làm việc với bảng users.
 * Kế thừa JpaRepository -> có sẵn findAll, findById, save, deleteById...
 * Spring tự sinh câu SQL dựa vào TÊN hàm (VD: findByEmail -> WHERE email = ?).
 */
public interface UserRepository extends JpaRepository<User, Long> {

    // SELECT * FROM users WHERE email = ?
    Optional<User> findByEmail(String email);

    // Kiểm tra email đã tồn tại chưa (dùng khi đăng ký)
    boolean existsByEmail(String email);

    // Đếm số tài khoản theo vai trò (dùng cho Dashboard)
    long countByRole(Role role);
}

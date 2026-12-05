package com.example.hotel.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Entity User ánh xạ (map) với bảng "users" trong SQL Server.
 * Mỗi đối tượng User = 1 dòng trong bảng users.
 */
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // id tự tăng (AUTO_INCREMENT)
    private Long id;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    private String phone;

    // @JsonIgnore: KHÔNG bao giờ trả mật khẩu về cho frontend
    @JsonIgnore
    @Column(nullable = false)
    private String password;

    // Lưu enum dưới dạng chữ ("CUSTOMER", "ADMIN") thay vì số 0, 1
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Column(name = "created_at")
    private LocalDateTime createdAt;
}

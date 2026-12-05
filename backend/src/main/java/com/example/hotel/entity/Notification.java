package com.example.hotel.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Entity Notification ánh xạ với bảng "notifications".
 * Mỗi lần đơn đặt phòng đổi trạng thái, hệ thống tạo 1 thông báo cho khách đặt đơn đó.
 */
@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "booking_code")
    private String bookingCode;

    // Trạng thái mới của đơn -> frontend chọn icon/màu
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BookingStatus type;

    @Column(nullable = false)
    private String message;

    @Column(name = "is_read", nullable = false)
    private boolean read;

    @Column(name = "created_at")
    private LocalDateTime createdAt;
}

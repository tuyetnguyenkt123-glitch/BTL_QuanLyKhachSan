package com.example.hotel.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Entity Booking ánh xạ với bảng "bookings".
 * Quan hệ:
 *  - Nhiều Booking thuộc về 1 User  (@ManyToOne)
 *  - Nhiều Booking thuộc về 1 Room  (@ManyToOne)
 */
@Entity
@Table(name = "bookings")
@Getter
@Setter
@NoArgsConstructor
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_code", nullable = false, unique = true)
    private String bookingCode; // VD: BK20261115001

    // Người đặt phòng. @JsonIgnore để không trả thông tin tài khoản ra ngoài
    // (thông tin khách đã có ở guestName, guestPhone, guestEmail)
    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    // Phòng được đặt -> khi trả JSON sẽ kèm luôn thông tin phòng
    @ManyToOne
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @Column(name = "guest_name", nullable = false)
    private String guestName;

    @Column(name = "guest_phone", nullable = false)
    private String guestPhone;

    @Column(name = "guest_email")
    private String guestEmail;

    @Column(name = "check_in", nullable = false)
    private LocalDate checkIn;

    @Column(name = "check_out", nullable = false)
    private LocalDate checkOut;

    @Column(name = "number_of_guests", nullable = false)
    private Integer numberOfGuests;

    @Column(name = "total_price", nullable = false)
    private BigDecimal totalPrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BookingStatus status;

    // Lý do hủy / từ chối do Admin nhập (null nếu đơn không bị hủy hoặc khách tự hủy)
    @Column(name = "cancel_reason")
    private String cancelReason;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // Đánh giá của khách (null nếu chưa đánh giá). Bỏ "booking" bên trong review để không lặp vô hạn khi trả JSON
    @JsonIgnoreProperties("booking")
    @OneToOne(mappedBy = "booking")
    private Review review;
}

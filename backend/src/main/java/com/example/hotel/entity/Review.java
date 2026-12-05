package com.example.hotel.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Entity Review ánh xạ với bảng "reviews" – đánh giá của khách cho 1 đơn ĐÃ HOÀN THÀNH.
 * Quan hệ: 1 Booking – 1 Review (@OneToOne). Người đánh giá chính là người đặt đơn.
 */
@Entity
@Table(name = "reviews")
@Getter
@Setter
@NoArgsConstructor
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Khi trả JSON kèm thông tin đơn (mã đơn, khách, phòng) nhưng bỏ "review" bên trong đơn để không lặp vô hạn
    @JsonIgnoreProperties("review")
    @OneToOne
    @JoinColumn(name = "booking_id", nullable = false, unique = true)
    private Booking booking;

    @Column(nullable = false)
    private Integer rating; // 1 -> 5 sao

    private String comment;

    @Column(name = "created_at")
    private LocalDateTime createdAt;
}

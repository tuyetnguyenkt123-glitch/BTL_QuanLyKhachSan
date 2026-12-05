package com.example.hotel.repository;

import com.example.hotel.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repository làm việc với bảng reviews.
 */
public interface ReviewRepository extends JpaRepository<Review, Long> {

    // Đơn này đã được đánh giá chưa?
    boolean existsByBooking_Id(Long bookingId);

    // Tất cả đánh giá, mới nhất lên đầu (Admin)
    List<Review> findAllByOrderByCreatedAtDesc();
}

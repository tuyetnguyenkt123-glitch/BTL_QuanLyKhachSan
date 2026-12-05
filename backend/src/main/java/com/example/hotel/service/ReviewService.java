package com.example.hotel.service;

import com.example.hotel.dto.ReviewRequest;
import com.example.hotel.entity.Booking;
import com.example.hotel.entity.BookingStatus;
import com.example.hotel.entity.Review;
import com.example.hotel.exception.AppException;
import com.example.hotel.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * ĐÁNH GIÁ đơn đặt phòng.
 */
@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private BookingService bookingService;

    /**
     * Khách đánh giá đơn của mình. Điều kiện:
     *  - Đơn thuộc về khách đang đăng nhập
     *  - Đơn đã HOÀN THÀNH
     *  - Chưa đánh giá trước đó (mỗi đơn 1 lần)
     */
    public Review createReview(Long userId, Long bookingId, ReviewRequest request) {
        Booking booking = bookingService.getMyBooking(userId, bookingId);

        if (booking.getStatus() != BookingStatus.COMPLETED) {
            throw new AppException("Chỉ đánh giá được đơn đã hoàn thành");
        }
        if (reviewRepository.existsByBooking_Id(bookingId)) {
            throw new AppException("Bạn đã đánh giá đơn này rồi");
        }

        Review review = new Review();
        review.setBooking(booking);
        review.setRating(request.getRating());
        String comment = request.getComment();
        review.setComment(comment == null || comment.isBlank() ? null : comment.trim());
        review.setCreatedAt(LocalDateTime.now());
        return reviewRepository.save(review);
    }

    // Admin: tất cả đánh giá
    public List<Review> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc();
    }
}

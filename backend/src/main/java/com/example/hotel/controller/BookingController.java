package com.example.hotel.controller;

import com.example.hotel.config.AuthInterceptor;
import com.example.hotel.dto.BookingRequest;
import com.example.hotel.dto.CancelRequest;
import com.example.hotel.dto.MessageResponse;
import com.example.hotel.dto.ReviewRequest;
import com.example.hotel.entity.Booking;
import com.example.hotel.entity.Review;
import com.example.hotel.service.BookingService;
import com.example.hotel.service.ReviewService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * API ĐẶT PHÒNG
 * Đường dẫn gốc: /api/bookings
 *
 * Lưu ý: Spring ưu tiên đường dẫn cố định (/my-bookings, /search) trước đường dẫn có biến ({bookingCode}),
 * nên GET /api/bookings/my-bookings KHÔNG bị hiểu nhầm là tra cứu mã "my-bookings".
 */
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private ReviewService reviewService;

    private Long getCurrentUserId(HttpSession session) {
        return (Long) session.getAttribute(AuthInterceptor.SESSION_USER_ID);
    }

    // ===================== KHÁCH HÀNG =====================

    // POST /api/bookings  – Đặt phòng (phải đăng nhập) -> đơn ở trạng thái CHỜ XÁC NHẬN
    @PostMapping
    public Booking createBooking(@Valid @RequestBody BookingRequest request, HttpSession session) {
        return bookingService.createBooking(getCurrentUserId(session), request);
    }

    // GET /api/bookings/my-bookings  – Lịch sử đặt phòng của tôi (phải đăng nhập)
    @GetMapping("/my-bookings")
    public List<Booking> getMyBookings(HttpSession session) {
        return bookingService.getMyBookings(getCurrentUserId(session));
    }

    // PUT /api/bookings/my-bookings/{id}/cancel  – Khách tự hủy đơn của mình
    @PutMapping("/my-bookings/{id}/cancel")
    public Booking cancelMyBooking(@PathVariable Long id, HttpSession session) {
        return bookingService.cancelByCustomer(getCurrentUserId(session), id);
    }

    // POST /api/bookings/my-bookings/{id}/review  – Khách đánh giá đơn đã hoàn thành
    @PostMapping("/my-bookings/{id}/review")
    public Review reviewMyBooking(@PathVariable Long id, @Valid @RequestBody ReviewRequest request,
                                  HttpSession session) {
        return reviewService.createReview(getCurrentUserId(session), id, request);
    }

    // GET /api/bookings/{bookingCode}  – Tra cứu đơn theo mã (ai cũng gọi được)
    @GetMapping("/{bookingCode}")
    public Booking getByBookingCode(@PathVariable String bookingCode) {
        return bookingService.getByBookingCode(bookingCode);
    }

    // ===================== ADMIN =====================

    // GET /api/bookings  – Tất cả đơn
    @GetMapping
    public List<Booking> getAllBookings() {
        return bookingService.getAllBookings();
    }

    // GET /api/bookings/search?code=BK2026  – Tìm đơn theo mã
    @GetMapping("/search")
    public List<Booking> searchBookings(@RequestParam(required = false) String code) {
        return bookingService.searchByCode(code);
    }

    // PUT /api/bookings/{id}/confirm  – Xác nhận đơn đang chờ
    @PutMapping("/{id}/confirm")
    public Booking confirmBooking(@PathVariable Long id) {
        return bookingService.confirmBooking(id);
    }

    // PUT /api/bookings/{id}/cancel  – Hủy / từ chối đơn, body: { "reason": "..." }
    @PutMapping("/{id}/cancel")
    public Booking cancelBooking(@PathVariable Long id, @Valid @RequestBody CancelRequest request) {
        return bookingService.cancelBooking(id, request.getReason());
    }

    // PUT /api/bookings/{id}/complete  – Đánh dấu hoàn thành
    @PutMapping("/{id}/complete")
    public Booking completeBooking(@PathVariable Long id) {
        return bookingService.completeBooking(id);
    }

    // DELETE /api/bookings/{id}  – Xóa đơn (chỉ đơn đã hủy)
    @DeleteMapping("/{id}")
    public MessageResponse deleteBooking(@PathVariable Long id) {
        bookingService.deleteBooking(id);
        return new MessageResponse("Đã xóa đơn đặt phòng");
    }
}

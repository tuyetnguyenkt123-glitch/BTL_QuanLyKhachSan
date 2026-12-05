package com.example.hotel.repository;

import com.example.hotel.entity.Booking;
import com.example.hotel.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Repository làm việc với bảng bookings.
 * Lưu ý: "User_Id" trong tên hàm nghĩa là đi vào thuộc tính user rồi lấy id (booking.user.id).
 */
public interface BookingRepository extends JpaRepository<Booking, Long> {

    // Tìm đơn theo mã đặt phòng (tra cứu)
    Optional<Booking> findByBookingCode(String bookingCode);

    // Lịch sử đặt phòng của 1 khách, đơn mới nhất lên đầu
    List<Booking> findByUser_IdOrderByCreatedAtDesc(Long userId);

    // Tất cả đơn, mới nhất lên đầu (Admin)
    List<Booking> findAllByOrderByCreatedAtDesc();

    // Tìm đơn có mã CHỨA chuỗi nhập vào, không phân biệt hoa thường (Admin tìm kiếm)
    List<Booking> findByBookingCodeContainingIgnoreCaseOrderByCreatedAtDesc(String code);

    // Phòng này đã từng có đơn nào chưa? (quyết định xóa hẳn hay chuyển INACTIVE)
    boolean existsByRoom_Id(Long roomId);

    // Khách còn đơn chưa hủy mà check-out >= hôm nay không? (dùng khi xóa tài khoản)
    boolean existsByUser_IdAndStatusNotAndCheckOutGreaterThanEqual(Long userId, BookingStatus status, LocalDate date);

    // Lấy mã đặt phòng lớn nhất bắt đầu bằng prefix (VD: "BK20261115") để sinh số thứ tự tiếp theo
    Optional<Booking> findTopByBookingCodeStartingWithOrderByBookingCodeDesc(String prefix);

    /**
     * ĐẾM SỐ ĐƠN BỊ TRÙNG LỊCH của 1 phòng – logic quan trọng nhất của hệ thống.
     * Hai khoảng ngày bị trùng khi:  checkIn mới < checkOut cũ  VÀ  checkOut mới > checkIn cũ
     * Bỏ qua các đơn đã hủy (CANCELLED).
     * Kết quả = 0 nghĩa là phòng còn trống.
     */
    @Query("SELECT COUNT(b) FROM Booking b " +
           "WHERE b.room.id = :roomId " +
           "AND b.status <> :cancelled " +
           "AND :checkIn < b.checkOut " +
           "AND :checkOut > b.checkIn")
    long countOverlappingBookings(@Param("roomId") Long roomId,
                                  @Param("checkIn") LocalDate checkIn,
                                  @Param("checkOut") LocalDate checkOut,
                                  @Param("cancelled") BookingStatus cancelled);

    // Tổng doanh thu của các đơn theo trạng thái (Dashboard). COALESCE để trả 0 khi chưa có đơn
    @Query("SELECT COALESCE(SUM(b.totalPrice), 0) FROM Booking b WHERE b.status = :status")
    BigDecimal sumTotalPriceByStatus(@Param("status") BookingStatus status);

    long countByStatus(BookingStatus status);
}

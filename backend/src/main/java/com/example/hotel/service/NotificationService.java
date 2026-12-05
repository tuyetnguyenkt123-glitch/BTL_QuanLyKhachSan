package com.example.hotel.service;

import com.example.hotel.entity.Booking;
import com.example.hotel.entity.BookingStatus;
import com.example.hotel.entity.Notification;
import com.example.hotel.exception.AppException;
import com.example.hotel.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * THÔNG BÁO cho khách hàng.
 * BookingService gọi notifyStatusChange(...) sau MỖI LẦN đơn đổi trạng thái.
 */
@Service
public class NotificationService {

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    @Autowired
    private NotificationRepository notificationRepository;

    /**
     * Tạo thông báo theo trạng thái MỚI của đơn.
     * @param previousStatus trạng thái trước khi đổi (null nếu đơn vừa tạo)
     * @param byCustomer     true nếu chính khách tự hủy (nội dung khác với Admin từ chối/hủy)
     */
    public void notifyStatusChange(Booking booking, BookingStatus previousStatus, boolean byCustomer) {
        if (booking.getUser() == null) {
            return; // tài khoản đã bị xóa -> không có ai để nhận thông báo
        }

        String code = booking.getBookingCode();
        // VD: "phòng Deluxe 201 (20/11/2026 - 22/11/2026)"
        String detail = "phòng " + booking.getRoom().getRoomType() + " " + booking.getRoom().getRoomNumber()
                + " (" + booking.getCheckIn().format(DATE) + " - " + booking.getCheckOut().format(DATE) + ")";

        String message = switch (booking.getStatus()) {
            case PENDING -> "Quý khách đã đặt thành công đơn " + code + " – " + detail
                    + ". Vui lòng chờ Sunrise Hotel xác nhận.";
            case CONFIRMED -> "Sunrise Hotel đã xác nhận đặt phòng cho mã đặt phòng " + code + " – " + detail
                    + " của quý khách.";
            case CANCELLED -> byCustomer
                    ? "Quý khách đã hủy đơn đặt phòng " + code + " – " + detail + "."
                    // Admin từ chối đơn đang chờ / hủy đơn đã xác nhận
                    : "Mã đặt phòng " + code + " – " + detail + " của quý khách đã bị "
                      + (previousStatus == BookingStatus.PENDING ? "từ chối" : "hủy")
                      + ". Lý do: " + booking.getCancelReason();
            case COMPLETED -> "Đơn đặt phòng " + code + " – " + detail
                    + " đã hoàn thành. Cảm ơn quý khách, hãy để lại đánh giá cho Sunrise Hotel nhé!";
        };

        Notification notification = new Notification();
        notification.setUser(booking.getUser());
        notification.setBookingCode(code);
        notification.setType(booking.getStatus());
        notification.setMessage(message);
        notification.setRead(false);
        notification.setCreatedAt(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    // Danh sách thông báo của khách đang đăng nhập
    public List<Notification> getMyNotifications(Long userId) {
        return notificationRepository.findByUser_IdOrderByCreatedAtDescIdDesc(userId);
    }

    // Đánh dấu 1 thông báo đã đọc
    public Notification markAsRead(Long userId, Long notificationId) {
        Notification notification = notificationRepository.findByIdAndUser_Id(notificationId, userId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Không tìm thấy thông báo"));
        notification.setRead(true);
        return notificationRepository.save(notification);
    }

    // Đánh dấu tất cả đã đọc
    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsRead(userId);
    }
}

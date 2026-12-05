package com.example.hotel.service;

import com.example.hotel.dto.BookingRequest;
import com.example.hotel.entity.Booking;
import com.example.hotel.entity.BookingStatus;
import com.example.hotel.entity.Room;
import com.example.hotel.entity.RoomStatus;
import com.example.hotel.entity.User;
import com.example.hotel.exception.AppException;
import com.example.hotel.repository.BookingRepository;
import com.example.hotel.repository.RoomRepository;
import com.example.hotel.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

/**
 * Xử lý nghiệp vụ ĐẶT PHÒNG.
 */
@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoomService roomService;

    @Autowired
    private NotificationService notificationService;

    /**
     * ĐẶT PHÒNG – các bước:
     * 1. Kiểm tra ngày, số người
     * 2. Kiểm tra phòng tồn tại, đang hoạt động, đủ sức chứa
     * 3. Kiểm tra phòng còn trống (không trùng lịch)
     * 4. Tính tổng tiền
     * 5. Sinh mã đặt phòng
     * 6. Lưu database
     *
     * @Transactional: các bước chạy trong 1 giao dịch, lỗi giữa chừng thì không lưu gì cả.
     */
    @Transactional
    public Booking createBooking(Long userId, BookingRequest request) {
        LocalDate checkIn = request.getCheckIn();
        LocalDate checkOut = request.getCheckOut();

        // B1. Kiểm tra ngày + số người
        roomService.validateDates(checkIn, checkOut, request.getNumberOfGuests());

        // B2. Kiểm tra phòng
        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Không tìm thấy phòng"));
        if (room.getStatus() != RoomStatus.AVAILABLE) {
            throw new AppException("Phòng hiện không nhận đặt");
        }
        if (request.getNumberOfGuests() > room.getCapacity()) {
            throw new AppException("Số người vượt quá sức chứa của phòng (tối đa " + room.getCapacity() + " người)");
        }

        // B3. Kiểm tra trùng lịch
        if (!roomService.isRoomAvailable(room.getId(), checkIn, checkOut)) {
            throw new AppException("Phòng không còn trống trong khoảng thời gian đã chọn");
        }

        // B4. Tính tiền = số đêm x giá phòng
        long nights = ChronoUnit.DAYS.between(checkIn, checkOut);
        BigDecimal totalPrice = room.getPrice().multiply(BigDecimal.valueOf(nights));

        // B5 + B6. Tạo đơn và lưu
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập"));

        Booking booking = new Booking();
        booking.setBookingCode(generateBookingCode());
        booking.setUser(user);
        booking.setRoom(room);
        booking.setGuestName(request.getGuestName().trim());
        booking.setGuestPhone(request.getGuestPhone().trim());
        booking.setGuestEmail(request.getGuestEmail());
        booking.setCheckIn(checkIn);
        booking.setCheckOut(checkOut);
        booking.setNumberOfGuests(request.getNumberOfGuests());
        booking.setTotalPrice(totalPrice);
        booking.setStatus(BookingStatus.PENDING); // chờ Sunrise Hotel (Admin) xác nhận
        booking.setCreatedAt(LocalDateTime.now());

        Booking saved = bookingRepository.save(booking);
        notificationService.notifyStatusChange(saved, null, false);
        return saved;
    }

    /**
     * SINH MÃ ĐẶT PHÒNG: "BK" + ngày hôm nay (yyyyMMdd) + số thứ tự 3 chữ số.
     * VD: đơn đầu tiên ngày 15/11/2026 -> BK20261115001, đơn thứ hai -> BK20261115002
     */
    private String generateBookingCode() {
        String prefix = "BK" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));

        // Tìm mã lớn nhất trong ngày hôm nay
        Optional<Booking> lastBooking = bookingRepository.findTopByBookingCodeStartingWithOrderByBookingCodeDesc(prefix);

        int nextNumber = 1;
        if (lastBooking.isPresent()) {
            String lastCode = lastBooking.get().getBookingCode();       // "BK20261115007"
            String lastNumber = lastCode.substring(prefix.length());    // "007"
            nextNumber = Integer.parseInt(lastNumber) + 1;              // 8
        }

        return prefix + String.format("%03d", nextNumber);             // "BK20261115008"
    }

    // TRA CỨU đơn theo mã
    public Booking getByBookingCode(String bookingCode) {
        return bookingRepository.findByBookingCode(bookingCode.trim().toUpperCase())
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Mã đặt phòng không tồn tại"));
    }

    // LỊCH SỬ đặt phòng của khách đang đăng nhập
    public List<Booking> getMyBookings(Long userId) {
        return bookingRepository.findByUser_IdOrderByCreatedAtDesc(userId);
    }

    // Admin: TẤT CẢ đơn
    public List<Booking> getAllBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc();
    }

    // Admin: TÌM đơn theo mã (gõ 1 phần mã cũng tìm được). Ô tìm kiếm trống -> trả tất cả
    public List<Booking> searchByCode(String code) {
        if (code == null || code.isBlank()) {
            return getAllBookings();
        }
        return bookingRepository.findByBookingCodeContainingIgnoreCaseOrderByCreatedAtDesc(code.trim());
    }

    // Lấy 1 đơn của khách đang đăng nhập (đơn của người khác -> báo không tìm thấy)
    public Booking getMyBooking(Long userId, Long bookingId) {
        Booking booking = getById(bookingId);
        if (booking.getUser() == null || !booking.getUser().getId().equals(userId)) {
            throw new AppException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng");
        }
        return booking;
    }

    // Khách được hủy khi: đơn đang Chờ xác nhận / Đã xác nhận VÀ hôm nay còn trước ngày check-in
    private boolean canCustomerCancel(Booking booking) {
        boolean activeStatus = booking.getStatus() == BookingStatus.PENDING
                || booking.getStatus() == BookingStatus.CONFIRMED;
        return activeStatus && LocalDate.now().isBefore(booking.getCheckIn());
    }

    /**
     * KHÁCH HỦY đơn của mình -> CANCELLED, phòng được giải phóng cho người khác đặt.
     */
    @Transactional
    public Booking cancelByCustomer(Long userId, Long bookingId) {
        Booking booking = getMyBooking(userId, bookingId);
        if (!canCustomerCancel(booking)) {
            throw new AppException("Chỉ hủy được đơn đang chờ xác nhận hoặc đã xác nhận, và phải hủy trước ngày check-in");
        }
        BookingStatus previous = booking.getStatus();
        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelReason(null);
        Booking saved = bookingRepository.save(booking);
        notificationService.notifyStatusChange(saved, previous, true);
        return saved;
    }

    /**
     * Admin XÁC NHẬN đơn: PENDING -> CONFIRMED.
     */
    @Transactional
    public Booking confirmBooking(Long id) {
        Booking booking = getById(id);
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new AppException("Chỉ xác nhận được đơn đang chờ xác nhận");
        }
        booking.setStatus(BookingStatus.CONFIRMED);
        Booking saved = bookingRepository.save(booking);
        notificationService.notifyStatusChange(saved, BookingStatus.PENDING, false);
        return saved;
    }

    /**
     * Admin HỦY / TỪ CHỐI đơn (bắt buộc có lý do): PENDING/CONFIRMED -> CANCELLED.
     * Chỉ đổi trạng thái, không xóa dữ liệu. Đơn đã hủy không chiếm phòng nữa -> khách khác đặt được.
     */
    @Transactional
    public Booking cancelBooking(Long id, String reason) {
        Booking booking = getById(id);
        BookingStatus previous = booking.getStatus();
        if (previous != BookingStatus.PENDING && previous != BookingStatus.CONFIRMED) {
            throw new AppException("Chỉ hủy được đơn đang chờ xác nhận hoặc đã xác nhận");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelReason(reason.trim());
        Booking saved = bookingRepository.save(booking);
        notificationService.notifyStatusChange(saved, previous, false);
        return saved;
    }

    /**
     * Admin đánh dấu HOÀN THÀNH: CONFIRMED -> COMPLETED (chỉ khi hôm nay >= ngày check-out, tức khách đã trả phòng).
     */
    @Transactional
    public Booking completeBooking(Long id) {
        Booking booking = getById(id);
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new AppException("Chỉ hoàn thành được đơn đã xác nhận");
        }
        if (LocalDate.now().isBefore(booking.getCheckOut())) {
            throw new AppException("Chưa tới ngày check-out, chưa thể hoàn thành đơn");
        }
        booking.setStatus(BookingStatus.COMPLETED);
        Booking saved = bookingRepository.save(booking);
        notificationService.notifyStatusChange(saved, BookingStatus.CONFIRMED, false);
        return saved;
    }

    /**
     * Admin XÓA đơn: chỉ được xóa đơn ĐÃ HỦY.
     */
    public void deleteBooking(Long id) {
        Booking booking = getById(id);
        if (booking.getStatus() != BookingStatus.CANCELLED) {
            throw new AppException("Chỉ được xóa đơn đã hủy. Vui lòng hủy đơn trước");
        }
        bookingRepository.delete(booking);
    }

    private Booking getById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng"));
    }
}

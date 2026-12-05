package com.example.hotel.service;

import com.example.hotel.dto.UpdateProfileRequest;
import com.example.hotel.entity.BookingStatus;
import com.example.hotel.entity.User;
import com.example.hotel.exception.AppException;
import com.example.hotel.repository.BookingRepository;
import com.example.hotel.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

/**
 * Xử lý THÔNG TIN CÁ NHÂN: xem, cập nhật, xóa tài khoản.
 */
@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookingRepository bookingRepository;

    // Lấy user theo id, không có -> lỗi 404
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
    }

    // Cập nhật họ tên, số điện thoại
    public User updateProfile(Long userId, UpdateProfileRequest request) {
        User user = getUserById(userId);
        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone().trim());
        return userRepository.save(user); // save() với user đã có id -> UPDATE
    }

    /**
     * Xóa tài khoản.
     * - Còn đơn chưa hủy và chưa đến ngày trả phòng -> KHÔNG cho xóa.
     * - Ngược lại -> xóa user. Database tự chuyển user_id trong bookings thành NULL
     *   (nhờ ON DELETE SET NULL), nên lịch sử đơn của khách sạn vẫn còn.
     */
    public void deleteAccount(Long userId) {
        User user = getUserById(userId);

        boolean hasActiveBooking = bookingRepository
                .existsByUser_IdAndStatusNotAndCheckOutGreaterThanEqual(userId, BookingStatus.CANCELLED, LocalDate.now());
        if (hasActiveBooking) {
            throw new AppException("Bạn còn đơn đặt phòng chưa hoàn thành, không thể xóa tài khoản");
        }

        userRepository.delete(user);
    }
}

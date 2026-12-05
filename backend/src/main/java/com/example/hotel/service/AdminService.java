package com.example.hotel.service;

import com.example.hotel.entity.BookingStatus;
import com.example.hotel.entity.Role;
import com.example.hotel.entity.RoomStatus;
import com.example.hotel.repository.BookingRepository;
import com.example.hotel.repository.RoomRepository;
import com.example.hotel.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Lấy số liệu thống kê cho trang Dashboard của Admin.
 */
@Service
public class AdminService {

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    public Map<String, Object> getStats() {
        // LinkedHashMap giữ đúng thứ tự khi trả JSON
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalRooms", roomRepository.count());
        stats.put("availableRooms", roomRepository.countByStatus(RoomStatus.AVAILABLE));
        stats.put("totalBookings", bookingRepository.count());
        stats.put("pendingBookings", bookingRepository.countByStatus(BookingStatus.PENDING));
        stats.put("confirmedBookings", bookingRepository.countByStatus(BookingStatus.CONFIRMED));
        stats.put("completedBookings", bookingRepository.countByStatus(BookingStatus.COMPLETED));
        stats.put("cancelledBookings", bookingRepository.countByStatus(BookingStatus.CANCELLED));
        stats.put("totalCustomers", userRepository.countByRole(Role.CUSTOMER));
        // Doanh thu = đơn đã xác nhận + đơn đã hoàn thành
        stats.put("revenue", bookingRepository.sumTotalPriceByStatus(BookingStatus.CONFIRMED)
                .add(bookingRepository.sumTotalPriceByStatus(BookingStatus.COMPLETED)));
        return stats;
    }
}

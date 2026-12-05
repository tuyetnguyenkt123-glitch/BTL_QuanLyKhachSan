package com.example.hotel.service;

import com.example.hotel.dto.DashboardStatsResponse;
import com.example.hotel.entity.BookingStatus;
import com.example.hotel.entity.Role;
import com.example.hotel.entity.RoomStatus;
import com.example.hotel.repository.BookingRepository;
import com.example.hotel.repository.RoomRepository;
import com.example.hotel.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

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

    public DashboardStatsResponse getStats() {
        return DashboardStatsResponse.builder()
                .totalRooms(roomRepository.count())
                .availableRooms(roomRepository.countByStatus(RoomStatus.AVAILABLE))
                .totalBookings(bookingRepository.count())
                .pendingBookings(bookingRepository.countByStatus(BookingStatus.PENDING))
                .confirmedBookings(bookingRepository.countByStatus(BookingStatus.CONFIRMED))
                .completedBookings(bookingRepository.countByStatus(BookingStatus.COMPLETED))
                .cancelledBookings(bookingRepository.countByStatus(BookingStatus.CANCELLED))
                .totalCustomers(userRepository.countByRole(Role.CUSTOMER))
                .revenue(calculateRevenue())
                .build();
    }

    // Doanh thu = đơn đã xác nhận + đơn đã hoàn thành (đơn chờ xác nhận / đã hủy không tính)
    private BigDecimal calculateRevenue() {
        return bookingRepository.sumTotalPriceByStatus(BookingStatus.CONFIRMED)
                .add(bookingRepository.sumTotalPriceByStatus(BookingStatus.COMPLETED));
    }
}

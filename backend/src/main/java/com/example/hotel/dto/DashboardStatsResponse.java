package com.example.hotel.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

/**
 * Số liệu thống kê trả về cho trang Dashboard của Admin (GET /api/admin/stats).
 * Tên các field chính là tên key trong JSON trả về.
 */
@Getter
@Builder
public class DashboardStatsResponse {

    private long totalRooms;          // tổng số phòng
    private long availableRooms;      // số phòng đang hoạt động

    private long totalBookings;       // tổng số đơn
    private long pendingBookings;     // chờ xác nhận
    private long confirmedBookings;   // đã xác nhận
    private long completedBookings;   // hoàn thành
    private long cancelledBookings;   // đã hủy

    private long totalCustomers;      // số tài khoản khách hàng
    private BigDecimal revenue;       // doanh thu = đơn đã xác nhận + đơn hoàn thành
}

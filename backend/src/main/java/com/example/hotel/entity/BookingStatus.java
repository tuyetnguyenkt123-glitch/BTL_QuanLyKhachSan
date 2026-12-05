package com.example.hotel.entity;

/**
 * Trạng thái đơn đặt phòng.
 *
 *   PENDING ──(Admin xác nhận)──► CONFIRMED ──(Admin hoàn thành)──► COMPLETED
 *      │                              │
 *      └──(Admin từ chối / khách hủy)─┴──(Admin hủy / khách hủy)──► CANCELLED
 */
public enum BookingStatus {
    PENDING,   // chờ xác nhận (đơn mới tạo)
    CONFIRMED, // đã xác nhận
    CANCELLED, // đã hủy (khách hủy hoặc Admin từ chối/hủy) -> không chiếm phòng nữa
    COMPLETED  // hoàn thành (khách đã ở xong) -> khách được đánh giá
}

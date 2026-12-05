package com.example.hotel.entity;

/**
 * Trạng thái phòng.
 */
public enum RoomStatus {
    AVAILABLE,   // đang hoạt động, khách đặt được
    MAINTENANCE, // đang bảo trì, khách thấy nhưng không đặt được
    INACTIVE     // ngừng kinh doanh, khách không thấy
}

package com.example.hotel.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * Response chỉ gồm 1 câu thông báo, dùng chung cho:
 *  - thao tác thành công không cần trả dữ liệu (đăng xuất, xóa đơn, xóa phòng...)
 *  - mọi lỗi (GlobalExceptionHandler)
 * JSON: { "message": "..." }
 */
@Getter
@AllArgsConstructor
public class MessageResponse {

    private String message;
}

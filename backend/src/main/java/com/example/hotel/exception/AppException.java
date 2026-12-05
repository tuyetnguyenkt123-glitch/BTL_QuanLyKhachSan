package com.example.hotel.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Lỗi nghiệp vụ của ứng dụng (VD: "Email đã tồn tại", "Phòng không còn trống").
 * Service chỉ cần: throw new AppException("Thông báo lỗi");
 * GlobalExceptionHandler sẽ bắt và trả về JSON: { "message": "Thông báo lỗi" }
 */
@Getter
public class AppException extends RuntimeException {

    private final HttpStatus status;

    // Mặc định là lỗi 400 - Bad Request (dữ liệu không hợp lệ)
    public AppException(String message) {
        this(HttpStatus.BAD_REQUEST, message);
    }

    // Dùng khi cần mã lỗi khác: 401 chưa đăng nhập, 403 không có quyền, 404 không tìm thấy
    public AppException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }
}

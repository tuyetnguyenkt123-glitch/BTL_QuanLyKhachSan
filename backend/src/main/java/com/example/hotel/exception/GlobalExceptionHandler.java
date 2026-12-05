package com.example.hotel.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.Map;

/**
 * Bắt TẤT CẢ lỗi xảy ra trong Controller/Service và đổi thành JSON gọn gàng:
 *      { "message": "Nội dung lỗi" }
 * Nhờ vậy frontend không bao giờ nhận lỗi Java/SQL thô.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    // Hàm tiện ích tạo response lỗi
    private ResponseEntity<Map<String, String>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of("message", message));
    }

    // 1. Lỗi nghiệp vụ do chính chúng ta ném ra (AppException)
    @ExceptionHandler(AppException.class)
    public ResponseEntity<Map<String, String>> handleAppException(AppException ex) {
        return error(ex.getStatus(), ex.getMessage());
    }

    // 2. Lỗi validation (@NotBlank, @Email, @Min...) -> lấy thông báo của lỗi đầu tiên
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().get(0).getDefaultMessage();
        return error(HttpStatus.BAD_REQUEST, message);
    }

    // 3. Thiếu tham số hoặc sai kiểu (VD: checkIn không phải ngày, id không phải số)
    @ExceptionHandler({MissingServletRequestParameterException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<Map<String, String>> handleBadParam(Exception ex) {
        return error(HttpStatus.BAD_REQUEST, "Dữ liệu không hợp lệ");
    }

    // 4. JSON gửi lên sai định dạng (VD: ngày sai, trạng thái không tồn tại)
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleBadJson(HttpMessageNotReadableException ex) {
        return error(HttpStatus.BAD_REQUEST, "Dữ liệu gửi lên không đúng định dạng");
    }

    // 5. Ảnh upload quá lớn
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, String>> handleMaxSize(MaxUploadSizeExceededException ex) {
        return error(HttpStatus.BAD_REQUEST, "Ảnh quá lớn, vui lòng chọn ảnh dưới 5MB");
    }

    // 6. Gọi sai đường dẫn API
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(NoResourceFoundException ex) {
        return error(HttpStatus.NOT_FOUND, "Không tìm thấy đường dẫn");
    }

    // 7. Mọi lỗi khác không lường trước -> in ra console để sửa, trả thông báo chung
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleOther(Exception ex) {
        ex.printStackTrace();
        return error(HttpStatus.INTERNAL_SERVER_ERROR, "Có lỗi xảy ra, vui lòng thử lại");
    }
}

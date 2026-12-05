import { HttpErrorResponse } from '@angular/common/http';

// Địa chỉ backend Spring Boot
export const BACKEND_URL = 'http://localhost:8080';
export const API_URL = BACKEND_URL + '/api';

/**
 * Lấy câu thông báo lỗi để hiển thị cho người dùng.
 * Backend luôn trả lỗi dạng { "message": "..." }
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.error && error.error.message) {
      return error.error.message;
    }
    if (error.status === 0) {
      return 'Không kết nối được tới server. Hãy kiểm tra backend đã chạy chưa.';
    }
  }
  return 'Có lỗi xảy ra, vui lòng thử lại';
}

/**
 * Đổi đường dẫn ảnh thành link đầy đủ.
 * - "/uploads/abc.jpg" -> "http://localhost:8080/uploads/abc.jpg" (ảnh Admin upload)
 * - "https://..."      -> giữ nguyên (ảnh mẫu trên mạng)
 * - không có ảnh       -> ảnh mặc định
 */
export function getImageUrl(image: string | null | undefined): string {
  if (!image) {
    return 'https://placehold.co/800x500?text=Hotel+Room';
  }
  if (image.startsWith('/uploads')) {
    return BACKEND_URL + image;
  }
  return image;
}

package com.example.hotel.service;

import com.example.hotel.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/**
 * Lưu ảnh phòng do Admin upload vào thư mục backend/uploads/
 */
@Service
public class FileService {

    // Lấy giá trị app.upload-dir trong application.properties (= "uploads")
    @Value("${app.upload-dir}")
    private String uploadDir;

    /**
     * Lưu file ảnh, trả về đường dẫn để lưu vào DB. VD: "/uploads/3f2a...c1.jpg"
     */
    public String saveImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new AppException("Vui lòng chọn ảnh");
        }

        // Chỉ nhận file ảnh (image/jpeg, image/png...)
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new AppException("File tải lên phải là ảnh (jpg, png, ...)");
        }

        // Lấy đuôi file gốc (.jpg, .png) và đặt tên mới ngẫu nhiên để không bị trùng
        String originalName = file.getOriginalFilename();
        String extension = "";
        if (originalName != null && originalName.contains(".")) {
            extension = originalName.substring(originalName.lastIndexOf("."))
                    .replaceAll("[^a-zA-Z0-9.]", ""); // bỏ ký tự lạ cho an toàn
        }
        String newFileName = UUID.randomUUID() + extension;

        try {
            Path folder = Paths.get(uploadDir);
            Files.createDirectories(folder); // tạo thư mục nếu chưa có
            Files.copy(file.getInputStream(), folder.resolve(newFileName), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new AppException(HttpStatus.INTERNAL_SERVER_ERROR, "Không lưu được ảnh, vui lòng thử lại");
        }

        return "/uploads/" + newFileName;
    }
}

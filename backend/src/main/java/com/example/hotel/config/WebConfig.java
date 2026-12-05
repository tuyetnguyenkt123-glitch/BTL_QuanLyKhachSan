package com.example.hotel.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

/**
 * Cấu hình chung cho Web:
 *  1. CORS        : cho phép React (localhost:5173) gọi API của Spring Boot (localhost:8080)
 *  2. Interceptor : đăng ký AuthInterceptor để kiểm tra đăng nhập / phân quyền
 *  3. Ảnh upload  : cho phép xem ảnh qua link http://localhost:8080/uploads/ten-anh.jpg
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Autowired
    private AuthInterceptor authInterceptor;

    @Value("${app.upload-dir}")
    private String uploadDir;

    // 1. CORS: trình duyệt chặn web ở cổng 5173 gọi sang cổng 8080 nếu không cấu hình
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:4200", "http://localhost:5173", "http://localhost:3000")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true); // cho phép gửi cookie Session (JSESSIONID)
    }

    // 2. Áp dụng AuthInterceptor cho tất cả API
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor).addPathPatterns("/api/**");
    }

    // 3. Ánh xạ đường dẫn /uploads/** tới thư mục uploads trên ổ cứng
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = Paths.get(uploadDir).toAbsolutePath().toUri().toString();
        if (!location.endsWith("/")) {
            location = location + "/";
        }
        registry.addResourceHandler("/uploads/**").addResourceLocations(location);
    }
}

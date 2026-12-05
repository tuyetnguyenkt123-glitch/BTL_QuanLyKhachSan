package com.example.hotel.controller;

import com.example.hotel.config.AuthInterceptor;
import com.example.hotel.dto.MessageResponse;
import com.example.hotel.entity.Notification;
import com.example.hotel.service.NotificationService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * API THÔNG BÁO của khách hàng (phải đăng nhập).
 * Đường dẫn gốc: /api/notifications
 */
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    private Long getCurrentUserId(HttpSession session) {
        return (Long) session.getAttribute(AuthInterceptor.SESSION_USER_ID);
    }

    // GET /api/notifications  – Thông báo của tôi, mới nhất lên đầu
    @GetMapping
    public List<Notification> getMyNotifications(HttpSession session) {
        return notificationService.getMyNotifications(getCurrentUserId(session));
    }

    // PUT /api/notifications/{id}/read  – Đánh dấu 1 thông báo đã đọc
    @PutMapping("/{id}/read")
    public Notification markAsRead(@PathVariable Long id, HttpSession session) {
        return notificationService.markAsRead(getCurrentUserId(session), id);
    }

    // PUT /api/notifications/read-all  – Đánh dấu tất cả đã đọc
    @PutMapping("/read-all")
    public MessageResponse markAllAsRead(HttpSession session) {
        notificationService.markAllAsRead(getCurrentUserId(session));
        return new MessageResponse("Đã đánh dấu tất cả là đã đọc");
    }
}

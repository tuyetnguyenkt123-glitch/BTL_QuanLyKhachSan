package com.example.hotel.controller;

import com.example.hotel.dto.DashboardStatsResponse;
import com.example.hotel.entity.Review;
import com.example.hotel.service.AdminService;
import com.example.hotel.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * API dành riêng cho ADMIN: Dashboard + xem đánh giá.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private ReviewService reviewService;

    // GET /api/admin/stats  – Số liệu thống kê
    @GetMapping("/stats")
    public DashboardStatsResponse getStats() {
        return adminService.getStats();
    }

    // GET /api/admin/reviews  – Tất cả đánh giá của khách hàng
    @GetMapping("/reviews")
    public List<Review> getAllReviews() {
        return reviewService.getAllReviews();
    }
}

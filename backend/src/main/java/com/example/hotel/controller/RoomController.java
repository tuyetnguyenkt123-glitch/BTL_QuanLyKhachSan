package com.example.hotel.controller;

import com.example.hotel.config.AuthInterceptor;
import com.example.hotel.dto.MessageResponse;
import com.example.hotel.dto.RoomRequest;
import com.example.hotel.dto.UploadResponse;
import com.example.hotel.entity.Room;
import com.example.hotel.service.FileService;
import com.example.hotel.service.RoomService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

/**
 * API PHÒNG
 * Đường dẫn gốc: /api/rooms
 * - GET  : ai cũng gọi được
 * - POST / PUT / DELETE : chỉ ADMIN (được kiểm tra trong AuthInterceptor)
 */
@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    @Autowired
    private RoomService roomService;

    @Autowired
    private FileService fileService;

    // Người gọi API có phải Admin không? (đọc role trong Session)
    private boolean isAdmin(HttpSession session) {
        return "ADMIN".equals(session.getAttribute(AuthInterceptor.SESSION_ROLE));
    }

    // GET /api/rooms  – Danh sách phòng
    @GetMapping
    public List<Room> getAllRooms(HttpSession session) {
        return roomService.getAllRooms(isAdmin(session));
    }

    // GET /api/rooms/featured?limit=3  – Phòng nổi bật (đặt nhiều nhất)
    @GetMapping("/featured")
    public List<Room> getFeaturedRooms(@RequestParam(defaultValue = "3") int limit) {
        return roomService.getFeaturedRooms(Math.min(Math.max(limit, 1), 20)); // giới hạn 1..20
    }

    // GET /api/rooms/available?checkIn=2026-11-20&checkOut=2026-11-22&guests=2  – Tìm phòng trống
    @GetMapping("/available")
    public List<Room> searchAvailableRooms(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
            @RequestParam(defaultValue = "1") Integer guests) {
        return roomService.searchAvailableRooms(checkIn, checkOut, guests);
    }

    // GET /api/rooms/{id}  – Chi tiết phòng
    @GetMapping("/{id}")
    public Room getRoomById(@PathVariable Long id, HttpSession session) {
        return roomService.getRoomById(id, isAdmin(session));
    }

    // POST /api/rooms  – Thêm phòng (Admin)
    @PostMapping
    public Room createRoom(@Valid @RequestBody RoomRequest request) {
        return roomService.createRoom(request);
    }

    // PUT /api/rooms/{id}  – Sửa phòng (Admin)
    @PutMapping("/{id}")
    public Room updateRoom(@PathVariable Long id, @Valid @RequestBody RoomRequest request) {
        return roomService.updateRoom(id, request);
    }

    // DELETE /api/rooms/{id}  – Xóa / ngừng kinh doanh phòng (Admin)
    @DeleteMapping("/{id}")
    public MessageResponse deleteRoom(@PathVariable Long id) {
        String message = roomService.deleteRoom(id);
        return new MessageResponse(message);
    }

    // POST /api/rooms/upload  – Upload ảnh phòng (Admin), gửi dạng form-data với key "file"
    // Trả về: { "url": "/uploads/abc.jpg" } -> frontend đưa url này vào ô "image" của form phòng
    @PostMapping("/upload")
    public UploadResponse uploadImage(@RequestParam("file") MultipartFile file) {
        String url = fileService.saveImage(file);
        return new UploadResponse(url);
    }
}

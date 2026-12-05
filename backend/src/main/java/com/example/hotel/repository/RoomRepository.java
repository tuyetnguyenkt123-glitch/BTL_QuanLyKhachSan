package com.example.hotel.repository;

import com.example.hotel.entity.Room;
import com.example.hotel.entity.RoomStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

/**
 * Repository làm việc với bảng rooms.
 */
public interface RoomRepository extends JpaRepository<Room, Long> {

    // Lấy các phòng có trạng thái KHÁC status truyền vào (dùng để ẩn phòng INACTIVE với khách)
    List<Room> findByStatusNotOrderByRoomNumberAsc(RoomStatus status);

    // Lấy tất cả phòng, sắp xếp theo số phòng (dùng cho Admin)
    List<Room> findAllByOrderByRoomNumberAsc();

    // Lấy phòng theo trạng thái và có sức chứa >= số người, sắp xếp giá tăng dần
    List<Room> findByStatusAndCapacityGreaterThanEqualOrderByPriceAsc(RoomStatus status, Integer capacity);

    // Kiểm tra số phòng đã tồn tại chưa (khi thêm phòng)
    boolean existsByRoomNumber(String roomNumber);

    // Kiểm tra số phòng có trùng với phòng KHÁC không (khi sửa phòng)
    boolean existsByRoomNumberAndIdNot(String roomNumber, Long id);

    long countByStatus(RoomStatus status);

    /**
     * Phòng được đặt NHIỀU NHẤT (dùng cho "Phòng nổi bật" ở trang chủ).
     * - Chỉ lấy phòng có trạng thái :status (AVAILABLE)
     * - Đếm TẤT CẢ đơn của mỗi phòng (kể cả đơn đã hủy)
     * - Bằng lượt đặt thì xếp theo số phòng
     * - Pageable quyết định lấy bao nhiêu phòng (VD: PageRequest.of(0, 3) -> 3 phòng đầu)
     */
    @Query("SELECT r FROM Room r WHERE r.status = :status " +
           "ORDER BY (SELECT COUNT(b) FROM Booking b WHERE b.room = r) DESC, " +
           "r.roomNumber ASC")
    List<Room> findMostBooked(@Param("status") RoomStatus status, Pageable pageable);
}

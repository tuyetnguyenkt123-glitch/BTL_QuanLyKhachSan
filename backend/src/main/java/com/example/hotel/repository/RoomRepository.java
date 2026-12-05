package com.example.hotel.repository;

import com.example.hotel.entity.Room;
import com.example.hotel.entity.RoomStatus;
import org.springframework.data.jpa.repository.JpaRepository;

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
}

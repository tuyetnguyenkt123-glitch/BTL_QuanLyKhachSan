package com.example.hotel.service;

import com.example.hotel.dto.RoomRequest;
import com.example.hotel.entity.BookingStatus;
import com.example.hotel.entity.Room;
import com.example.hotel.entity.RoomStatus;
import com.example.hotel.exception.AppException;
import com.example.hotel.repository.BookingRepository;
import com.example.hotel.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Xử lý nghiệp vụ PHÒNG: xem, tìm phòng trống, thêm, sửa, xóa.
 */
@Service
public class RoomService {

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private BookingRepository bookingRepository;

    /**
     * Danh sách phòng.
     * - Admin: thấy tất cả.
     * - Khách: không thấy phòng INACTIVE (ngừng kinh doanh).
     */
    public List<Room> getAllRooms(boolean isAdmin) {
        if (isAdmin) {
            return roomRepository.findAllByOrderByRoomNumberAsc();
        }
        return roomRepository.findByStatusNotOrderByRoomNumberAsc(RoomStatus.INACTIVE);
    }

    /**
     * Phòng nổi bật: các phòng đang hoạt động có nhiều lượt đặt nhất (tính cả đơn đã hủy).
     */
    public List<Room> getFeaturedRooms(int limit) {
        return roomRepository.findMostBooked(RoomStatus.AVAILABLE, PageRequest.of(0, limit));
    }

    /**
     * Chi tiết 1 phòng. Khách không xem được phòng INACTIVE.
     */
    public Room getRoomById(Long id, boolean isAdmin) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Không tìm thấy phòng"));

        if (!isAdmin && room.getStatus() == RoomStatus.INACTIVE) {
            throw new AppException(HttpStatus.NOT_FOUND, "Không tìm thấy phòng");
        }
        return room;
    }

    /**
     * Kiểm tra dữ liệu ngày + số người (dùng chung cho TÌM PHÒNG và ĐẶT PHÒNG).
     */
    public void validateDates(LocalDate checkIn, LocalDate checkOut, Integer guests) {
        if (checkIn == null || checkOut == null) {
            throw new AppException("Vui lòng chọn ngày check-in và check-out");
        }
        if (checkIn.isBefore(LocalDate.now())) {
            throw new AppException("Ngày check-in không được ở quá khứ");
        }
        if (!checkOut.isAfter(checkIn)) {
            throw new AppException("Ngày check-out phải sau check-in");
        }
        if (guests == null || guests <= 0) {
            throw new AppException("Số người phải lớn hơn 0");
        }
    }

    /**
     * Phòng có còn trống trong khoảng [checkIn, checkOut) không?
     * Còn trống = không có đơn (chưa hủy) nào bị trùng lịch.
     */
    public boolean isRoomAvailable(Long roomId, LocalDate checkIn, LocalDate checkOut) {
        long count = bookingRepository.countOverlappingBookings(roomId, checkIn, checkOut, BookingStatus.CANCELLED);
        return count == 0;
    }

    /**
     * TÌM PHÒNG TRỐNG.
     * B1: Lấy các phòng đang AVAILABLE và đủ sức chứa.
     * B2: Với mỗi phòng, kiểm tra có bị trùng lịch không -> không trùng thì thêm vào kết quả.
     */
    public List<Room> searchAvailableRooms(LocalDate checkIn, LocalDate checkOut, Integer guests) {
        validateDates(checkIn, checkOut, guests);

        List<Room> candidates = roomRepository
                .findByStatusAndCapacityGreaterThanEqualOrderByPriceAsc(RoomStatus.AVAILABLE, guests);

        List<Room> result = new ArrayList<>();
        for (Room room : candidates) {
            if (isRoomAvailable(room.getId(), checkIn, checkOut)) {
                result.add(room);
            }
        }
        return result;
    }

    /**
     * THÊM PHÒNG (Admin).
     */
    public Room createRoom(RoomRequest request) {
        String roomNumber = request.getRoomNumber().trim();
        if (roomRepository.existsByRoomNumber(roomNumber)) {
            throw new AppException("Số phòng " + roomNumber + " đã tồn tại");
        }

        Room room = new Room();
        copyRequestToRoom(request, room);
        return roomRepository.save(room); // INSERT
    }

    /**
     * SỬA PHÒNG (Admin): giá, loại, mô tả, ảnh, trạng thái...
     */
    public Room updateRoom(Long id, RoomRequest request) {
        Room room = getRoomById(id, true);

        String roomNumber = request.getRoomNumber().trim();
        if (roomRepository.existsByRoomNumberAndIdNot(roomNumber, id)) {
            throw new AppException("Số phòng " + roomNumber + " đã tồn tại");
        }

        copyRequestToRoom(request, room);
        return roomRepository.save(room); // UPDATE (vì room đã có id)
    }

    /**
     * XÓA PHÒNG (Admin).
     * - Phòng chưa từng có đơn -> xóa hẳn khỏi database.
     * - Phòng đã có đơn       -> KHÔNG xóa, chỉ chuyển sang INACTIVE (ngừng kinh doanh)
     *                            để giữ lại lịch sử đặt phòng.
     * Trả về câu thông báo để hiển thị cho Admin.
     */
    public String deleteRoom(Long id) {
        Room room = getRoomById(id, true);

        if (bookingRepository.existsByRoom_Id(id)) {
            room.setStatus(RoomStatus.INACTIVE);
            roomRepository.save(room);
            return "Phòng " + room.getRoomNumber() + " đã có đơn đặt nên được chuyển sang Ngừng kinh doanh";
        }

        roomRepository.delete(room);
        return "Xóa phòng " + room.getRoomNumber() + " thành công";
    }

    // Chép dữ liệu từ request (form) sang entity Room - dùng chung cho thêm và sửa
    private void copyRequestToRoom(RoomRequest request, Room room) {
        room.setRoomNumber(request.getRoomNumber().trim());
        room.setRoomType(request.getRoomType().trim());
        room.setPrice(request.getPrice());
        room.setCapacity(request.getCapacity());
        room.setDescription(request.getDescription());
        room.setAmenities(request.getAmenities());
        room.setImage(request.getImage());
        room.setStatus(request.getStatus());
    }
}

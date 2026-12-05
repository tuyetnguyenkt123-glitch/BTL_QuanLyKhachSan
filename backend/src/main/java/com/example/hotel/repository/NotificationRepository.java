package com.example.hotel.repository;

import com.example.hotel.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/**
 * Repository làm việc với bảng notifications.
 */
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // Thông báo của 1 khách, mới nhất lên đầu
    List<Notification> findByUser_IdOrderByCreatedAtDescIdDesc(Long userId);

    // Tìm thông báo theo id NHƯNG phải thuộc đúng khách đó (không cho đánh dấu thông báo của người khác)
    Optional<Notification> findByIdAndUser_Id(Long id, Long userId);

    // Đánh dấu tất cả thông báo của khách là đã đọc
    @Modifying
    @Query("UPDATE Notification n SET n.read = true WHERE n.user.id = :userId AND n.read = false")
    int markAllAsRead(@Param("userId") Long userId);
}

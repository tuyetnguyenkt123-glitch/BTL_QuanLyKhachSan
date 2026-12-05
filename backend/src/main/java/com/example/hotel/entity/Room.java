package com.example.hotel.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Entity Room ánh xạ với bảng "rooms".
 */
@Entity
@Table(name = "rooms")
@Getter
@Setter
@NoArgsConstructor
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "room_number", nullable = false, unique = true)
    private String roomNumber;   // số phòng: 101, 102...

    @Column(name = "room_type", nullable = false)
    private String roomType;     // Standard, Deluxe, Suite...

    // Dùng BigDecimal cho tiền để không bị sai số như double
    @Column(nullable = false)
    private BigDecimal price;    // giá 1 đêm

    @Column(nullable = false)
    private Integer capacity;    // số người tối đa

    private String description;   // cột NVARCHAR(MAX)

    private String amenities;    // tiện nghi: "Wifi, Điều hòa, TV"

    private String image;        // "/uploads/abc.jpg" hoặc link ảnh

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RoomStatus status;
}

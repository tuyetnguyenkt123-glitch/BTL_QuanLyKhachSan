package com.example.hotel.dto;

import com.example.hotel.entity.RoomStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Dữ liệu Admin gửi lên khi THÊM / SỬA phòng.
 */
@Getter
@Setter
public class RoomRequest {

    @NotBlank(message = "Số phòng không được để trống")
    private String roomNumber;

    @NotBlank(message = "Loại phòng không được để trống")
    private String roomType;

    @NotNull(message = "Giá phòng không được để trống")
    @Positive(message = "Giá phòng phải lớn hơn 0")
    private BigDecimal price;

    @NotNull(message = "Sức chứa không được để trống")
    @Min(value = 1, message = "Sức chứa phải lớn hơn 0")
    private Integer capacity;

    private String description;

    private String amenities;

    private String image;

    @NotNull(message = "Trạng thái không được để trống")
    private RoomStatus status;
}

package com.example.hotel.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

/**
 * Dữ liệu khách gửi lên khi ĐẶT PHÒNG.
 * Ngày gửi dạng chuỗi "yyyy-MM-dd", VD: "2026-11-20" -> Spring tự đổi sang LocalDate.
 */
@Getter
@Setter
public class BookingRequest {

    @NotNull(message = "Vui lòng chọn phòng")
    private Long roomId;

    @NotNull(message = "Ngày check-in không được để trống")
    private LocalDate checkIn;

    @NotNull(message = "Ngày check-out không được để trống")
    private LocalDate checkOut;

    @NotNull(message = "Số người không được để trống")
    @Min(value = 1, message = "Số người phải lớn hơn 0")
    private Integer numberOfGuests;

    @NotBlank(message = "Họ tên không được để trống")
    private String guestName;

    @NotBlank(message = "Số điện thoại không được để trống")
    private String guestPhone;

    @Email(message = "Email không đúng định dạng")
    private String guestEmail;
}

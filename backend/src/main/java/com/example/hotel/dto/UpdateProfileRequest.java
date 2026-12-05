package com.example.hotel.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/**
 * Dữ liệu khi khách CẬP NHẬT THÔNG TIN CÁ NHÂN.
 * Email dùng để đăng nhập nên không cho sửa.
 */
@Getter
@Setter
public class UpdateProfileRequest {

    @NotBlank(message = "Họ tên không được để trống")
    private String fullName;

    @NotBlank(message = "Số điện thoại không được để trống")
    private String phone;
}

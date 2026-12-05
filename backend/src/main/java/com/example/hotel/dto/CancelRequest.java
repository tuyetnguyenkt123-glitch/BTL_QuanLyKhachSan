package com.example.hotel.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Admin gửi lên khi HỦY / TỪ CHỐI đơn: bắt buộc có lý do (sẽ gửi thông báo cho khách).
 */
@Getter
@Setter
public class CancelRequest {

    @NotBlank(message = "Vui lòng nhập lý do hủy")
    @Size(max = 500, message = "Lý do hủy tối đa 500 ký tự")
    private String reason;
}

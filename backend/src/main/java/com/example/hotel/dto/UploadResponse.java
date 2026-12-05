package com.example.hotel.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * Kết quả upload ảnh phòng.
 * JSON: { "url": "/uploads/abc.jpg" }
 */
@Getter
@AllArgsConstructor
public class UploadResponse {

    private String url;
}

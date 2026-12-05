package com.example.hotel;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Class khởi động ứng dụng Spring Boot.
 * Chạy hàm main() -> Spring tự quét các class trong package com.example.hotel
 * (Controller, Service, Repository...) và khởi động server ở cổng 8080.
 */
@SpringBootApplication
public class HotelApplication {

    public static void main(String[] args) {
        SpringApplication.run(HotelApplication.class, args);
    }
}

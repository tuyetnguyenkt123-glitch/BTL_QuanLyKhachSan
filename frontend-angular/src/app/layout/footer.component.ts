import { Component } from '@angular/core';

/**
 * Chân trang: thông tin liên hệ khách sạn.
 */
@Component({
  selector: 'app-footer',
  template: `
    <footer class="footer mt-5">
      <div class="container py-4">
        <div class="row g-4">
          <div class="col-md-5">
            <h5 class="fw-bold"><i class="bi bi-brightness-high-fill me-2"></i>Sunrise Hotel</h5>
            <p class="mb-0 small">
              Khách sạn tiêu chuẩn 4 sao tại trung tâm thành phố. Không gian yên tĩnh,
              phục vụ tận tâm – nơi kỳ nghỉ của bạn trọn vẹn.
            </p>
          </div>
          <div class="col-md-4">
            <h6 class="fw-bold">Liên hệ</h6>
            <p class="mb-1 small"><i class="bi bi-geo-alt me-2"></i>Số 1 Đường Bình Minh, Hà Nội (địa chỉ demo)</p>
            <p class="mb-1 small"><i class="bi bi-telephone me-2"></i>1900 1234</p>
            <p class="mb-0 small"><i class="bi bi-envelope me-2"></i>contact&#64;sunrisehotel.vn</p>
          </div>
          <div class="col-md-3">
            <h6 class="fw-bold">Giờ nhận / trả phòng</h6>
            <p class="mb-1 small">Nhận phòng: từ 14:00</p>
            <p class="mb-0 small">Trả phòng: trước 12:00</p>
          </div>
        </div>
        <hr />
        <p class="text-center small mb-0">© 2026 Sunrise Hotel – Bài tập lớn Lập trình hướng đối tượng</p>
      </div>
    </footer>
  `,
})
export class FooterComponent {}

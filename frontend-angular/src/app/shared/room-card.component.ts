import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { getImageUrl } from '../core/api';
import { AuthService } from '../core/auth.service';
import { PricePipe } from '../core/format.pipes';
import { ROOM_STATUS } from '../core/format';
import { Room } from '../core/models';

/**
 * THẺ PHÒNG hiển thị trong danh sách:
 *   Ảnh | Loại phòng + số phòng | Sức chứa | Mô tả ngắn | Giá | [Xem chi tiết] [Đặt phòng]
 *
 * Input:
 *  - room  : dữ liệu phòng từ API
 *  - query : tham số tìm kiếm { checkIn, checkOut, guests } để mang ngày đã chọn sang trang chi tiết / đặt phòng
 */
@Component({
  selector: 'app-room-card',
  imports: [RouterLink, PricePipe],
  template: `
    <div class="card room-card h-100">
      <div class="position-relative">
        <img [src]="imageUrl()" class="card-img-top room-img" [alt]="room().roomType" />
        <span class="badge position-absolute top-0 end-0 m-2" [class]="'bg-' + status().color">
          {{ status().label }}
        </span>
      </div>

      <div class="card-body d-flex flex-column">
        <h5 class="card-title mb-1">
          Phòng {{ room().roomType }} <span class="text-muted fs-6">#{{ room().roomNumber }}</span>
        </h5>
        <p class="text-muted small mb-2"><i class="bi bi-people me-1"></i>Tối đa {{ room().capacity }} người</p>
        <p class="card-text small text-truncate-2">{{ room().description }}</p>

        <!-- mt-auto: đẩy phần giá + nút xuống đáy thẻ để các thẻ đều nhau -->
        <div class="mt-auto">
          <p class="price mb-3">
            {{ room().price | price }}<span class="text-muted fs-6 fw-normal"> / đêm</span>
          </p>
          <div class="d-flex gap-2">
            <a [routerLink]="['/rooms', room().id]" [queryParams]="query()" class="btn btn-outline-primary flex-fill">
              Xem chi tiết
            </a>
            @if (canBook()) {
              <a routerLink="/booking" [queryParams]="bookingParams()" class="btn btn-primary flex-fill">Đặt phòng</a>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class RoomCardComponent {
  private auth = inject(AuthService);

  readonly room = input.required<Room>();
  readonly query = input<Record<string, string>>({});

  readonly status = computed(() => ROOM_STATUS[this.room().status]);
  readonly imageUrl = computed(() => getImageUrl(this.room().image));
  // Chỉ hiện nút Đặt phòng khi phòng đang hoạt động và người dùng KHÔNG phải admin
  readonly canBook = computed(() => this.room().status === 'AVAILABLE' && !this.auth.isAdmin());
  readonly bookingParams = computed(() => ({ roomId: this.room().id, ...this.query() }));
}

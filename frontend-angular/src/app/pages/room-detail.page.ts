import { Component, computed, inject, signal } from '@angular/core';
import { DateInputComponent } from '../shared/date-input.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { getErrorMessage, getImageUrl } from '../core/api';
import { AuthService } from '../core/auth.service';
import { PricePipe } from '../core/format.pipes';
import { ROOM_STATUS, addDays, countNights, toInputDate } from '../core/format';
import { Room } from '../core/models';
import { RoomService } from '../core/room.service';

/**
 * TRANG CHI TIẾT PHÒNG: /rooms/:id
 * Bên trái: ảnh, mô tả, tiện nghi. Bên phải: khung đặt phòng (chọn ngày, xem tạm tính).
 */
@Component({
  selector: 'app-room-detail-page',
  imports: [FormsModule, RouterLink, PricePipe, DateInputComponent],
  templateUrl: './room-detail.page.html',
})
export class RoomDetailPage {
  private roomService = inject(RoomService);
  private route = inject(ActivatedRoute);
  readonly auth = inject(AuthService); // admin chỉ xem phòng, không đặt phòng

  readonly room = signal<Room | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  // Ngày lấy từ trang tìm kiếm (nếu có), không thì mặc định hôm nay -> ngày mai
  // (signal để phần tạm tính tự cập nhật khi đổi ngày)
  private params = this.route.snapshot.queryParamMap;
  readonly checkIn = signal(this.params.get('checkIn') || addDays(0));
  readonly checkOut = signal(this.params.get('checkOut') || addDays(1));
  readonly guests = signal(Number(this.params.get('guests')) || 1);
  readonly today = toInputDate(new Date());

  readonly status = computed(() => (this.room() ? ROOM_STATUS[this.room()!.status] : null));
  readonly imageUrl = computed(() => getImageUrl(this.room()?.image));
  // Tách chuỗi tiện nghi "Wifi, Điều hòa, TV" thành mảng ["Wifi", "Điều hòa", "TV"]
  readonly amenities = computed(() =>
    this.room()?.amenities ? this.room()!.amenities!.split(',').map((a) => a.trim()) : []
  );
  // Tạm tính tiền (chỉ để hiển thị, backend sẽ tính lại khi đặt)
  readonly nights = computed(() => countNights(this.checkIn(), this.checkOut()));

  constructor() {
    // Lấy :id trên URL; đổi id (bấm sang phòng khác) thì tải lại
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((p) => this.load(p.get('id')!));
  }

  private async load(id: string): Promise<void> {
    this.loading.set(true);
    try {
      this.room.set(await this.roomService.getRoomById(id));
    } catch (err) {
      this.error.set(getErrorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }
}

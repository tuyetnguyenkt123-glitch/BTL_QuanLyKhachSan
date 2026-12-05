import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { getErrorMessage } from '../core/api';
import { VnDatePipe } from '../core/format.pipes';
import { Room } from '../core/models';
import { RoomService } from '../core/room.service';
import { RoomCardComponent } from '../shared/room-card.component';
import { SearchBoxComponent } from '../shared/search-box.component';

/**
 * TRANG DANH SÁCH PHÒNG
 * - /rooms                                            -> hiển thị tất cả phòng
 * - /rooms?checkIn=2026-11-20&checkOut=...&guests=2   -> hiển thị phòng CÒN TRỐNG
 */
@Component({
  selector: 'app-room-list-page',
  imports: [SearchBoxComponent, RoomCardComponent, VnDatePipe],
  templateUrl: './room-list.page.html',
})
export class RoomListPage {
  private roomService = inject(RoomService);

  readonly checkIn = signal<string | null>(null);
  readonly checkOut = signal<string | null>(null);
  readonly guests = signal<string | null>(null);
  readonly isSearching = signal(false);
  // Tham số để truyền sang trang chi tiết / đặt phòng
  readonly query = signal<Record<string, string>>({});

  readonly rooms = signal<Room[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor() {
    // Chạy lại mỗi khi tham số tìm kiếm trên URL thay đổi
    // takeUntilDestroyed: tự hủy theo dõi khi rời trang
    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((params) => this.load(params));
  }

  private async load(params: ParamMap): Promise<void> {
    const checkIn = params.get('checkIn');
    const checkOut = params.get('checkOut');
    const guests = params.get('guests') || '1';
    const isSearching = Boolean(checkIn && checkOut);

    this.checkIn.set(checkIn);
    this.checkOut.set(checkOut);
    this.guests.set(params.get('guests'));
    this.isSearching.set(isSearching);
    this.query.set(isSearching ? { checkIn: checkIn!, checkOut: checkOut!, guests } : {});

    this.loading.set(true);
    this.error.set('');
    try {
      // Có ngày -> gọi API tìm phòng trống; không có -> lấy tất cả phòng
      const data = isSearching
        ? await this.roomService.searchAvailableRooms(checkIn!, checkOut!, guests)
        : await this.roomService.getAllRooms();
      this.rooms.set(data);
    } catch (err) {
      this.rooms.set([]);
      this.error.set(getErrorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }
}

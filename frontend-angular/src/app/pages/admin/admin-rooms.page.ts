import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../core/admin.service';
import { getErrorMessage, getImageUrl } from '../../core/api';
import { PricePipe } from '../../core/format.pipes';
import { ROOM_STATUS } from '../../core/format';
import { Room } from '../../core/models';
import { RoomService } from '../../core/room.service';
import { ModalComponent } from '../../shared/modal.component';

/**
 * QUẢN LÝ PHÒNG: /admin/rooms
 * Bảng danh sách phòng + nút Thêm / Sửa / Xóa.
 * (Admin gọi GET /api/rooms sẽ thấy cả phòng INACTIVE)
 */
@Component({
  selector: 'app-admin-rooms-page',
  imports: [RouterLink, PricePipe, ModalComponent],
  templateUrl: './admin-rooms.page.html',
})
export class AdminRoomsPage implements OnInit {
  private roomService = inject(RoomService);
  private adminService = inject(AdminService);

  readonly STATUS = ROOM_STATUS;
  readonly getImageUrl = getImageUrl;

  readonly rooms = signal<Room[]>([]);
  readonly loading = signal(true);
  readonly message = signal('');
  readonly error = signal('');

  // Phòng đang chờ xác nhận xóa (null = popup đang đóng)
  readonly roomToDelete = signal<Room | null>(null);
  readonly deleting = signal(false);

  ngOnInit(): void {
    this.loadRooms();
  }

  // Tải danh sách phòng (gọi lại sau mỗi lần xóa)
  async loadRooms(): Promise<void> {
    this.loading.set(true);
    try {
      this.rooms.set(await this.roomService.getAllRooms());
    } catch (err) {
      this.error.set(getErrorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }

  // Nút [Xóa] trong popup -> gọi API DELETE /api/rooms/{id}
  async confirmDelete(): Promise<void> {
    this.message.set('');
    this.error.set('');
    this.deleting.set(true);
    try {
      const result = await this.adminService.deleteRoom(this.roomToDelete()!.id);
      // Backend trả về: "Xóa phòng 101 thành công"
      // hoặc "Phòng 101 đã có đơn đặt nên được chuyển sang Ngừng kinh doanh"
      this.message.set(result.message);
      this.loadRooms();
    } catch (err) {
      this.error.set(getErrorMessage(err));
    } finally {
      this.deleting.set(false);
      this.roomToDelete.set(null); // đóng popup
    }
  }
}

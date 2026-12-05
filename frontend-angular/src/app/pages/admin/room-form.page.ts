import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminService } from '../../core/admin.service';
import { RoomRequest } from '../../core/dto';
import { getErrorMessage, getImageUrl } from '../../core/api';
import { RoomStatus } from '../../core/models';
import { RoomService } from '../../core/room.service';

/**
 * FORM THÊM / SỬA PHÒNG – dùng chung 1 trang cho 2 chức năng:
 *   /admin/rooms/add       -> không có id  -> THÊM  (POST /api/rooms)
 *   /admin/rooms/edit/:id  -> có id        -> SỬA   (PUT  /api/rooms/{id})
 */
@Component({
  selector: 'app-room-form-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './room-form.page.html',
})
export class RoomFormPage implements OnInit {
  private roomService = inject(RoomService);
  private adminService = inject(AdminService);
  private router = inject(Router);

  // Gợi ý loại phòng (vẫn có thể gõ loại khác)
  readonly roomTypes = ['Standard', 'Superior', 'Deluxe', 'Suite', 'Family'];
  readonly getImageUrl = getImageUrl;

  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  readonly isEdit = Boolean(this.id);

  form = {
    roomNumber: '',
    roomType: '',
    price: null as number | null,
    capacity: 2,
    description: '',
    amenities: '',
    image: '',
    status: 'AVAILABLE' as RoomStatus,
  };
  readonly loading = signal(this.isEdit);
  readonly uploading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly title = signal(this.isEdit ? 'Sửa phòng' : 'Thêm phòng mới');

  // Chế độ SỬA: lấy dữ liệu phòng cũ điền vào form
  async ngOnInit(): Promise<void> {
    if (!this.isEdit) return;
    try {
      const room = await this.roomService.getRoomById(this.id!);
      this.form = {
        roomNumber: room.roomNumber,
        roomType: room.roomType,
        price: room.price,
        capacity: room.capacity,
        description: room.description || '',
        amenities: room.amenities || '',
        image: room.image || '',
        status: room.status,
      };
      this.title.set(`Sửa phòng ${room.roomNumber}`);
    } catch (err) {
      this.error.set(getErrorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }

  // Chọn file ảnh -> upload ngay lên backend -> nhận đường dẫn -> gán vào ô image
  async handleFileChange(event: Event): Promise<void> {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (!file) return;

    this.error.set('');
    this.uploading.set(true);
    try {
      const result = await this.adminService.uploadImage(file);
      this.form.image = result.url; // VD: "/uploads/abc.jpg"
    } catch (err) {
      this.error.set(getErrorMessage(err));
    } finally {
      this.uploading.set(false);
      inputEl.value = ''; // cho phép chọn lại cùng 1 file
    }
  }

  // Kiểm tra dữ liệu
  private validate(): string {
    const f = this.form;
    if (!String(f.roomNumber).trim()) return 'Số phòng không được để trống';
    if (!f.roomType.trim()) return 'Loại phòng không được để trống';
    if (!f.price || Number(f.price) <= 0) return 'Giá phòng phải lớn hơn 0';
    if (!f.capacity || Number(f.capacity) < 1) return 'Sức chứa phải lớn hơn 0';
    return '';
  }

  async handleSubmit(): Promise<void> {
    const message = this.validate();
    if (message) {
      this.error.set(message);
      return;
    }

    // Đổi giá và sức chứa sang số trước khi gửi
    const data: RoomRequest = { ...this.form, price: Number(this.form.price), capacity: Number(this.form.capacity) };

    this.error.set('');
    this.saving.set(true);
    try {
      if (this.isEdit) {
        await this.adminService.updateRoom(this.id!, data);
      } else {
        await this.adminService.createRoom(data);
      }
      this.router.navigate(['/admin/rooms']);
    } catch (err) {
      this.error.set(getErrorMessage(err)); // VD: "Số phòng 101 đã tồn tại"
    } finally {
      this.saving.set(false);
    }
  }
}

import { Component, OnChanges, inject, input } from '@angular/core';
import { DateInputComponent } from './date-input.component';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { addDays, toInputDate } from '../core/format';

/**
 * Ô TÌM PHÒNG: Check-in, Check-out, Số người, nút [Tìm phòng].
 * Bấm tìm -> chuyển sang trang /rooms?checkIn=...&checkOut=...&guests=...
 * Trang /rooms sẽ đọc các tham số này và gọi API tìm phòng trống.
 *
 * Input (không bắt buộc): giá trị ban đầu của các ô.
 */
@Component({
  selector: 'app-search-box',
  imports: [FormsModule, DateInputComponent],
  template: `
    <form class="search-box" (ngSubmit)="handleSubmit()">
      <div class="row g-2 align-items-end">
        <div class="col-md-4">
          <label class="form-label small fw-semibold"><i class="bi bi-calendar-check me-1"></i>Check-in</label>
          <app-date-input name="checkIn" [(ngModel)]="checkIn" [min]="today" />
        </div>
        <div class="col-md-4">
          <label class="form-label small fw-semibold"><i class="bi bi-calendar-x me-1"></i>Check-out</label>
          <app-date-input name="checkOut" [(ngModel)]="checkOut" [min]="checkIn || today" />
        </div>
        <div class="col-md-2">
          <label class="form-label small fw-semibold"><i class="bi bi-people me-1"></i>Số người</label>
          <input type="number" class="form-control" name="guests" min="1" max="10" [(ngModel)]="guests" />
        </div>
        <div class="col-md-2 d-grid">
          <button type="submit" class="btn btn-primary"><i class="bi bi-search me-1"></i>Tìm phòng</button>
        </div>
      </div>
      @if (error) {
        <div class="text-danger small mt-2">{{ error }}</div>
      }
    </form>
  `,
})
export class SearchBoxComponent implements OnChanges {
  private router = inject(Router);

  readonly initCheckIn = input<string | null>(null);
  readonly initCheckOut = input<string | null>(null);
  readonly initGuests = input<string | null>(null);

  // Mặc định: nhận phòng hôm nay, trả phòng ngày mai, 2 người
  checkIn = addDays(0);
  checkOut = addDays(1);
  guests = 2;
  error = '';
  readonly today = toInputDate(new Date());

  // Chạy mỗi khi input thay đổi (VD: URL tìm kiếm đổi) -> điền lại các ô
  ngOnChanges(): void {
    this.checkIn = this.initCheckIn() || addDays(0);
    this.checkOut = this.initCheckOut() || addDays(1);
    this.guests = Number(this.initGuests()) || 2;
  }

  handleSubmit(): void {
    // Kiểm tra dữ liệu trước khi chuyển trang
    if (!this.checkIn || !this.checkOut) {
      this.error = 'Vui lòng chọn ngày check-in và check-out';
      return;
    }
    if (this.checkIn < this.today) {
      this.error = 'Ngày check-in không được ở quá khứ';
      return;
    }
    if (this.checkOut <= this.checkIn) {
      this.error = 'Ngày check-out phải sau check-in';
      return;
    }
    if (this.guests < 1) {
      this.error = 'Số người phải lớn hơn 0';
      return;
    }
    this.error = '';
    this.router.navigate(['/rooms'], {
      queryParams: { checkIn: this.checkIn, checkOut: this.checkOut, guests: this.guests },
    });
  }
}

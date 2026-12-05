import { Component, ElementRef, forwardRef, input, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { formatDate } from '../core/format';

/**
 * Ô CHỌN NGÀY luôn hiển thị dạng dd/MM/yyyy.
 *
 * Lý do: <input type="date"> của trình duyệt hiển thị theo ngôn ngữ của máy
 * (trình duyệt tiếng Anh sẽ hiện tháng/ngày/năm: 12/05/2026 = 5 tháng 12) -> dễ đọc nhầm.
 *
 * Cách làm: hiện 1 ô chữ dd/MM/yyyy; bấm vào thì mở lịch của ô date gốc (đang ẩn bên dưới).
 * Giá trị trao đổi với form vẫn là "yyyy-MM-dd" (đúng định dạng backend cần), dùng được với ngModel:
 *   <app-date-input name="checkIn" [min]="today" [(ngModel)]="checkIn" />
 */
@Component({
  selector: 'app-date-input',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateInputComponent), multi: true }],
  template: `
    <div class="position-relative">
      <input type="text" class="form-control date-display" readonly placeholder="dd/mm/yyyy"
        [value]="display()" [disabled]="disabled()" (click)="openPicker()" (keydown.enter)="openPicker()"
        (keydown.space)="openPicker(); $event.preventDefault()" />
      <i class="bi bi-calendar3 date-icon"></i>
      <!-- Ô date gốc: ẩn đi, chỉ dùng để mở bảng lịch -->
      <input #picker type="date" class="date-picker-hidden" tabindex="-1" aria-hidden="true"
        [value]="value()" [min]="min() || ''" [max]="max() || ''" (change)="onPick(picker.value)" />
    </div>
  `,
  styles: `
    .date-display { cursor: pointer; background-color: #fff; padding-right: 2.25rem; }
    .date-display:disabled { background-color: var(--bs-secondary-bg); cursor: default; }
    .date-icon { position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); pointer-events: none; color: #6c757d; }
    .date-picker-hidden { position: absolute; left: 0; bottom: 0; width: 100%; height: 0; opacity: 0; border: 0; padding: 0; pointer-events: none; }
  `,
})
export class DateInputComponent implements ControlValueAccessor {
  readonly min = input<string | null | undefined>();
  readonly max = input<string | null | undefined>();

  readonly value = signal(''); // "yyyy-MM-dd"
  readonly disabled = signal(false);
  private readonly picker = viewChild.required<ElementRef<HTMLInputElement>>('picker');

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  // "2026-12-05" -> "05/12/2026"
  display(): string {
    return formatDate(this.value());
  }

  openPicker(): void {
    if (this.disabled()) return;
    const el = this.picker().nativeElement;
    try {
      el.showPicker(); // Chrome, Edge, Firefox, Safari mới đều hỗ trợ
    } catch {
      el.focus();
    }
  }

  onPick(v: string): void {
    this.value.set(v);
    this.onChange(v);
    this.onTouched();
  }

  // ===== Các hàm ControlValueAccessor để dùng được với ngModel =====
  writeValue(v: string | null): void {
    this.value.set(v || '');
  }
  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}

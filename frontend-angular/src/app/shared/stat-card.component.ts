import { Component, input } from '@angular/core';

/**
 * Ô THỐNG KÊ trên Dashboard admin.
 *
 * Cách dùng:
 *   <app-stat-card title="Tổng phòng" [value]="stats.totalRooms" icon="bi-door-open" color="primary">
 *     3 phòng đang hoạt động      <- dòng mô tả phụ, chèn vào chỗ <ng-content>
 *   </app-stat-card>
 *
 * host.class: chính thẻ <app-stat-card> là 1 cột của lưới Bootstrap (đặt trong <div class="row">).
 */
@Component({
  selector: 'app-stat-card',
  host: { class: 'col-sm-6 col-xl-3' },
  template: `
    <div class="card stat-card h-100 border-start border-4" [class]="'border-' + color()">
      <div class="card-body d-flex align-items-center">
        <div class="flex-grow-1">
          <div class="text-muted small">{{ title() }}</div>
          <div class="fs-4 fw-bold">{{ value() }}</div>
          <div class="text-muted small"><ng-content></ng-content></div>
        </div>
        <i class="bi fs-1 opacity-50" [class]="icon() + ' text-' + color()"></i>
      </div>
    </div>
  `,
})
export class StatCardComponent {
  readonly title = input.required<string>();
  readonly value = input.required<string | number>();
  readonly icon = input.required<string>(); // tên icon Bootstrap Icons, VD: "bi-door-open"
  readonly color = input<'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary'>('primary');
}

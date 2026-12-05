import { Component, input, output } from '@angular/core';

/**
 * HỘP THOẠI (popup) dùng chung, giao diện modal của Bootstrap nhưng điều khiển bằng Angular.
 *
 * Cách dùng:
 *   @if (open()) {
 *     <app-modal title="Tiêu đề" (closed)="open.set(false)">
 *       Nội dung
 *       <div modal-footer> <button>OK</button> </div>
 *     </app-modal>
 *   }
 * <ng-content>: chỗ Angular "chèn" nội dung đặt giữa thẻ <app-modal>...</app-modal>
 */
@Component({
  selector: 'app-modal',
  template: `
    <div class="modal d-block" tabindex="-1" (click)="closed.emit()">
      <!-- stopPropagation: bấm bên trong hộp thoại thì không bị đóng -->
      <div class="modal-dialog modal-dialog-centered" (click)="$event.stopPropagation()">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">{{ title() }}</h5>
            <button type="button" class="btn-close" (click)="closed.emit()"></button>
          </div>
          <div class="modal-body">
            <ng-content></ng-content>
          </div>
          <div class="modal-footer">
            <ng-content select="[modal-footer]"></ng-content>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop show"></div>
  `,
})
export class ModalComponent {
  readonly title = input('');
  readonly closed = output<void>();
}

import { Component, inject } from '@angular/core';
import { ConfirmService } from '../core/confirm.service';
import { ModalComponent } from './modal.component';

/**
 * Giao diện của HỘP THOẠI XÁC NHẬN dùng chung (đặt 1 lần trong App).
 * Hiện ra khi có component gọi ConfirmService.confirm(...).
 */
@Component({
  selector: 'app-confirm-dialog',
  imports: [ModalComponent],
  template: `
    @if (confirmService.options(); as opt) {
      <app-modal [title]="opt.title" (closed)="confirmService.close(false)">
        <p class="mb-0">{{ opt.message }}</p>
        <div modal-footer>
          @if (opt.cancelText) {
            <button class="btn btn-secondary me-2" (click)="confirmService.close(false)">{{ opt.cancelText }}</button>
          }
          <button [class]="'btn btn-' + opt.variant" (click)="confirmService.close(true)">{{ opt.confirmText }}</button>
        </div>
      </app-modal>
    }
  `,
})
export class ConfirmDialogComponent {
  readonly confirmService = inject(ConfirmService);
}

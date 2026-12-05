import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string | null; // null = chỉ có 1 nút (dạng thông báo)
  variant?: 'primary' | 'danger' | 'success' | 'warning'; // màu nút đồng ý
}

/**
 * HỘP THOẠI XÁC NHẬN dùng chung, thay cho window.confirm / alert của trình duyệt
 * (hộp thoại của trình duyệt luôn hiện dòng "localhost cho biết" và không đổi được giao diện).
 *
 * Cách dùng trong component:
 *   private confirmDialog = inject(ConfirmService);
 *   if (!(await this.confirmDialog.confirm({ title: 'Xác nhận đơn', message: 'Xác nhận đơn BK...?' }))) return;
 *
 * Giao diện hộp thoại nằm ở ConfirmDialogComponent (đặt 1 lần trong App).
 */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  // Hộp thoại đang mở (null = đang đóng)
  readonly options = signal<Required<ConfirmOptions> | null>(null);
  private resolveFn: ((result: boolean) => void) | null = null;

  // Mở hộp thoại, trả về Promise -> chờ người dùng bấm nút (true = đồng ý)
  confirm(opts: ConfirmOptions): Promise<boolean> {
    this.options.set({
      title: 'Xác nhận',
      confirmText: 'Đồng ý',
      cancelText: 'Hủy',
      variant: 'primary',
      ...opts,
    } as Required<ConfirmOptions>);
    return new Promise((resolve) => (this.resolveFn = resolve));
  }

  close(result: boolean): void {
    this.options.set(null);
    this.resolveFn?.(result);
    this.resolveFn = null;
  }
}

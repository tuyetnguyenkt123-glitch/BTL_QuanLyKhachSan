import { Pipe, PipeTransform } from '@angular/core';
import { formatDate, formatDateTime, formatPrice } from './format';

/**
 * PIPE: định dạng dữ liệu ngay trong template HTML.
 *   {{ room.price | price }}           -> 1.200.000 VNĐ
 *   {{ booking.checkIn | vnDate }}     -> 20/11/2026
 *   {{ n.createdAt | vnDateTime }}     -> 15:30 20/11/2026
 */
@Pipe({ name: 'price' })
export class PricePipe implements PipeTransform {
  transform(value: number): string {
    return formatPrice(value);
  }
}

@Pipe({ name: 'vnDate' })
export class VnDatePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return formatDate(value);
  }
}

@Pipe({ name: 'vnDateTime' })
export class VnDateTimePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return formatDateTime(value);
  }
}

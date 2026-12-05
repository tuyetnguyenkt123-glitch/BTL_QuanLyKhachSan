import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/admin.service';
import { getErrorMessage } from '../../core/api';
import { VnDatePipe, VnDateTimePipe } from '../../core/format.pipes';
import { Review } from '../../core/models';
import { StarRatingComponent } from '../../shared/star-rating.component';

/**
 * XEM ĐÁNH GIÁ: /admin/reviews
 * Hiển thị tất cả đánh giá khách hàng gửi cho các đơn đặt phòng đã hoàn thành.
 */
@Component({
  selector: 'app-admin-reviews-page',
  imports: [FormsModule, VnDatePipe, VnDateTimePipe, StarRatingComponent],
  templateUrl: './admin-reviews.page.html',
})
export class AdminReviewsPage implements OnInit {
  private adminService = inject(AdminService);

  readonly reviews = signal<Review[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly filter = signal(0); // 0 = tất cả, 1..5 = lọc theo số sao

  readonly average = computed(() => {
    const list = this.reviews();
    return list.length > 0 ? (list.reduce((sum, r) => sum + r.rating, 0) / list.length).toFixed(1) : null;
  });
  readonly roundedAverage = computed(() => Math.round(Number(this.average())));
  readonly shown = computed(() => (this.filter() ? this.reviews().filter((r) => r.rating === this.filter()) : this.reviews()));

  async ngOnInit(): Promise<void> {
    try {
      this.reviews.set(await this.adminService.getAllReviews());
    } catch (err) {
      this.error.set(getErrorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }
}

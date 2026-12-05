import { Component, input, output } from '@angular/core';

/**
 * Hiển thị / chọn SỐ SAO (1 -> 5).
 *   <app-star-rating [value]="4" />                                    -> chỉ hiển thị
 *   <app-star-rating [value]="rating" [editable]="true" (changed)="..." /> -> bấm để chọn
 */
@Component({
  selector: 'app-star-rating',
  template: `
    <span class="star-rating" [style.font-size]="size()">
      @for (star of stars; track star) {
        <i
          class="bi text-warning"
          [class.bi-star-fill]="star <= value()"
          [class.bi-star]="star > value()"
          [class.clickable]="editable()"
          [title]="editable() ? star + ' sao' : ''"
          (click)="editable() && changed.emit(star)"
        ></i>
      }
    </span>
  `,
})
export class StarRatingComponent {
  readonly value = input(0);
  readonly editable = input(false);
  readonly size = input('1rem');
  readonly changed = output<number>();
  readonly stars = [1, 2, 3, 4, 5];
}

import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Room } from '../core/models';
import { RoomService } from '../core/room.service';
import { RoomCardComponent } from '../shared/room-card.component';
import { SearchBoxComponent } from '../shared/search-box.component';

/**
 * TRANG CHỦ: Banner + ô tìm phòng + giới thiệu + phòng nổi bật.
 */
@Component({
  selector: 'app-home-page',
  imports: [RouterLink, SearchBoxComponent, RoomCardComponent],
  templateUrl: './home.page.html',
})
export class HomePage implements OnInit {
  private roomService = inject(RoomService);

  // Các tiện ích của khách sạn (hiển thị ở mục "Vì sao chọn chúng tôi")
  readonly features = [
    { icon: 'bi-wifi', title: 'Wifi miễn phí', text: 'Internet tốc độ cao ở mọi khu vực' },
    { icon: 'bi-cup-hot', title: 'Bữa sáng ngon', text: 'Buffet sáng phong phú mỗi ngày' },
    { icon: 'bi-water', title: 'Hồ bơi', text: 'Hồ bơi ngoài trời view thành phố' },
    { icon: 'bi-shield-check', title: 'An toàn 24/7', text: 'Bảo vệ và lễ tân luôn túc trực' },
  ];

  readonly rooms = signal<Room[]>([]);

  // ngOnInit: chạy 1 lần khi trang vừa mở -> lấy 3 phòng được đặt nhiều nhất làm "phòng nổi bật"
  async ngOnInit(): Promise<void> {
    try {
      this.rooms.set(await this.roomService.getFeaturedRooms(3));
    } catch {
      this.rooms.set([]); // lỗi thì không hiển thị phòng nổi bật
    }
  }
}

# Sunrise Hotel – Ứng dụng quản lý đặt phòng khách sạn

Ứng dụng web cho phép khách tìm phòng trống, đặt phòng, theo dõi và đánh giá đơn; quản trị viên quản lý phòng, duyệt đơn và xem thống kê.

**Công nghệ:** Spring Boot 3.5 (Java 17) + Angular 22 (TypeScript) + SQL Server 2022.

| Thành phần | Thư mục | Địa chỉ |
|---|---|---|
| Backend (REST API) | `backend/` | http://localhost:8080/api |
| Frontend | `frontend-angular/` | http://localhost:4200 |
| Database | `database.sql` | SQL Server `localhost:1433`, DB `hotel_booking` |

---

## 1. Chức năng chính

| Đối tượng | Chức năng |
|---|---|
| Khách vãng lai | Xem trang chủ, danh sách và chi tiết phòng; tìm phòng trống theo ngày và số người; tra cứu đơn theo mã; đăng ký; đăng nhập |
| Khách hàng | Đặt phòng; xem lịch sử đơn; hủy đơn trước ngày check-in, đặt lại; đánh giá đơn đã hoàn thành; nhận thông báo; sửa thông tin cá nhân, xóa tài khoản |
| Quản trị viên | Dashboard thống kê; thêm/sửa/xóa phòng, tải ảnh; xác nhận, từ chối/hủy (kèm lý do), hoàn thành, xóa đơn; tìm đơn theo mã; xem đánh giá |

Trạng thái đơn đặt phòng:

```
PENDING ──(Admin xác nhận)──► CONFIRMED ──(Admin hoàn thành, khi đã tới ngày check-out)──► COMPLETED
   │                              │
   └──(Admin từ chối / khách hủy)─┴──(Admin hủy kèm lý do / khách hủy trước check-in)──► CANCELLED
```

---

## 2. Kiến trúc hệ thống

### 2.1. Tổng quan

Hệ thống theo mô hình **Client – Server**:

```
┌──────────────────────┐   HTTP/JSON + cookie   ┌──────────────────────────┐   JDBC    ┌──────────────────┐
│  Trình duyệt         │ ─────────────────────► │  Backend Spring Boot     │ ────────► │  SQL Server 2022 │
│  Angular SPA (:4200) │ ◄───────────────────── │  REST API /api (:8080)   │ ◄──────── │  hotel_booking   │
└──────────────────────┘                        └──────────────────────────┘           └──────────────────┘
```

- **Frontend** (Angular, cổng 4200) chỉ hiển thị giao diện và gọi API, trao đổi dữ liệu dạng JSON.
- **Backend** (Spring Boot, cổng 8080) xử lý nghiệp vụ, tổ chức theo kiến trúc phân lớp Controller – Service – Repository.
- **Cơ sở dữ liệu** (SQL Server) gồm 5 bảng, truy cập qua Spring Data JPA / Hibernate.
- **Đăng nhập** dùng `HttpSession` phía server. Trình duyệt giữ cookie `JSESSIONID` và frontend gửi kèm cookie ở mọi request (`withCredentials`). Backend bật CORS cho `http://localhost:4200`.

### 2.2. Các lớp (layers)

| Lớp | Vị trí | Nhiệm vụ |
|---|---|---|
| Presentation | `frontend-angular/src/app/pages`, `pages/admin`, `layout`, `shared` | Trang và component giao diện (standalone component, dữ liệu giữ trong signal) |
| Routing & Guard | `app.routes.ts`, `core/auth.guard.ts` | Ánh xạ URL tới trang; `roleGuard` chặn trang theo vai trò |
| Core (FE) | `core/*.service.ts`, `credentials.interceptor.ts`, `api.ts`, `models.ts`, `dto.ts` | Gọi API bằng `HttpClient`, lưu người dùng đăng nhập, định nghĩa kiểu dữ liệu |
| Config / Interceptor | `backend/.../config` (`WebConfig`, `AuthInterceptor`) | CORS, phục vụ ảnh `/uploads/**`; kiểm tra đăng nhập và phân quyền API (PUBLIC / LOGIN / ADMIN) |
| Controller | `backend/.../controller` (6 lớp) | Nhận request, kiểm tra dữ liệu bằng `@Valid`, gọi Service, trả JSON |
| Service | `backend/.../service` (8 lớp) | Nghiệp vụ: kiểm tra ngày, trùng lịch, tính tiền, sinh mã đơn, chuyển trạng thái, tạo thông báo, lưu ảnh |
| Repository | `backend/.../repository` (5 interface `JpaRepository`) | Đọc/ghi CSDL bằng hàm theo tên và JPQL `@Query` |
| Model | `backend/.../entity` (5 Entity + 3 enum), `backend/.../dto` | Ánh xạ bảng; dữ liệu vào/ra của API |
| Exception | `backend/.../exception` | `AppException`, `GlobalExceptionHandler`: mọi lỗi trả về `{ "message": "..." }` |
| Database | SQL Server | Bảng `users`, `rooms`, `bookings`, `reviews`, `notifications` |

`backend/...` là viết tắt của `backend/src/main/java/com/example/hotel`.

### 2.3. Luồng xử lý một request

```
Người dùng → Page component → Angular Service ──HTTP──► AuthInterceptor → Controller → Service → Repository → SQL Server
                    ▲                                                                                  │
                    └───────────────── JSON (hoặc { "message": "..." } khi lỗi) ◄──────────────────────┘
```

Ví dụ đặt phòng: `BookingPage` gọi `POST /api/bookings`. `BookingService.createBooking` kiểm tra ngày, sức chứa và trùng lịch (`BookingRepository.countOverlappingBookings`), tính tiền, sinh mã `BKyyyyMMddNNN`, lưu đơn `PENDING` và tạo thông báo cho khách.

### 2.4. Cấu trúc thư mục

```
hotel-booking/
├── backend/                          Spring Boot (Maven)
│   ├── pom.xml
│   ├── api-test.http                 Bộ request test API
│   └── src/main/
│       ├── java/com/example/hotel/
│       │   ├── HotelApplication.java Lớp khởi động (main)
│       │   ├── config/  controller/  service/  repository/
│       │   ├── entity/  dto/  exception/
│       └── resources/application.properties
├── frontend-angular/                 Angular CLI
│   └── src/app/
│       ├── app.ts, app.config.ts, app.routes.ts
│       ├── core/                     Service gọi API, guard, interceptor, model
│       ├── layout/                   Layout khách, header, footer, layout admin
│       ├── pages/  (pages/admin/)    Các trang khách và quản trị
│       └── shared/                   Component dùng chung
├── database.sql                      Tạo DB, bảng, dữ liệu mẫu, tài khoản SQL
├── migration_v2.sql                  Nâng cấp DB từ bản cũ
└── run-project.bat, run-backend.bat, run-frontend.bat, stop-project.bat
```

### 2.5. Cơ sở dữ liệu

| Bảng | Nội dung | Quan hệ |
|---|---|---|
| `users` | Tài khoản (role `CUSTOMER` / `ADMIN`, mật khẩu mã hóa BCrypt) | 1 – n `bookings` (xóa user thì `user_id` của đơn thành NULL), 1 – n `notifications` (xóa theo) |
| `rooms` | Phòng: số phòng, loại, giá, sức chứa, tiện nghi, ảnh, trạng thái | 1 – n `bookings`; phòng đã có đơn khi xóa sẽ chuyển sang `INACTIVE` |
| `bookings` | Đơn đặt phòng: mã đơn, ngày nhận/trả, số người, tổng tiền, trạng thái, lý do hủy | 1 – 0..1 `reviews` |
| `reviews` | Đánh giá 1–5 sao cho đơn đã hoàn thành (mỗi đơn một lần) | — |
| `notifications` | Thông báo cho khách khi đơn đổi trạng thái | — |

### 2.6. API

Backend có 30 API với tiền tố `http://localhost:8080/api`, chia theo nhóm:

| Nhóm | Đường dẫn |
|---|---|
| Xác thực | `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me` |
| Phòng | `/rooms`, `/rooms/featured`, `/rooms/available`, `/rooms/{id}`, `/rooms/upload` |
| Đặt phòng | `/bookings`, `/bookings/my-bookings`, `/bookings/my-bookings/{id}/cancel`, `/bookings/my-bookings/{id}/review`, `/bookings/{bookingCode}`, `/bookings/search`, `/bookings/{id}/confirm`, `/bookings/{id}/cancel`, `/bookings/{id}/complete` |
| Người dùng | `/users/profile` (GET, PUT, DELETE) |
| Thông báo | `/notifications`, `/notifications/{id}/read`, `/notifications/read-all` |
| Quản trị | `/admin/stats`, `/admin/reviews` |

Ảnh tải lên được phục vụ tại `http://localhost:8080/uploads/<tên file>`. Dự án **không gọi API của bên thứ ba**; ảnh phòng mẫu trong `database.sql` là link ảnh công khai do trình duyệt tự tải.

---

## 3. Hướng dẫn cài đặt

### 3.1. Phần mềm cần có

- JDK 17 trở lên (có thể dùng JDK đi kèm IntelliJ IDEA)
- Maven 3 (có thể dùng Maven đi kèm IntelliJ IDEA)
- Node.js 20+ và npm
- SQL Server 2022 và SQL Server Management Studio (SSMS) hoặc `sqlcmd`

### 3.2. Cấu hình SQL Server

1. Khi cài SQL Server, chọn chế độ xác thực **Mixed Mode** (SQL Server and Windows Authentication).
2. Mở **SQL Server Configuration Manager** → SQL Server Network Configuration → Protocols for MSSQLSERVER → bật **TCP/IP** với cổng **1433**.
3. Khởi động lại dịch vụ SQL Server.

### 3.3. Tạo cơ sở dữ liệu (chỉ làm một lần)

Mở `database.sql` trong SSMS bằng tài khoản quản trị rồi bấm **Execute (F5)**, hoặc chạy:

```bash
sqlcmd -S localhost -E -i database.sql
```

Script sẽ:
- xóa DB `hotel_booking` cũ nếu có, rồi tạo lại DB, 5 bảng, ràng buộc, index và dữ liệu mẫu;
- tạo login `hotel_user` / `Hotel@123456` với quyền `db_owner` (khớp với `application.properties`).

> **Cảnh báo:** chạy lại `database.sql` sẽ **xóa toàn bộ dữ liệu cũ**. Nếu DB được tạo từ bản cũ (chưa có trạng thái COMPLETED, bảng `reviews`, `notifications`), hãy chạy `migration_v2.sql` thay vì `database.sql`: dữ liệu cũ được giữ nguyên và có thể chạy lại nhiều lần.

### 3.4. Cấu hình backend

File `backend/src/main/resources/application.properties`:

```properties
server.port=8080
spring.datasource.url=jdbc:sqlserver://localhost:1433;databaseName=hotel_booking;encrypt=true;trustServerCertificate=true
spring.datasource.username=hotel_user
spring.datasource.password=Hotel@123456
spring.jpa.hibernate.ddl-auto=none
spring.servlet.multipart.max-file-size=5MB
app.upload-dir=uploads
server.servlet.session.timeout=2h
```

- SQL Server dùng instance có tên (VD `localhost\SQLEXPRESS`) hoặc cổng khác → sửa `spring.datasource.url`.
- `ddl-auto=none`: Hibernate không tự tạo/sửa bảng, bảng phải được tạo bằng `database.sql`.
- Ảnh tải lên được lưu ở `backend/uploads/`; thư mục này tự tạo ở lần tải ảnh đầu tiên.

---

## 4. Chạy hệ thống

### 4.1. Chạy nhanh trên Windows

- **Chạy cả project:** bấm đúp `run-project.bat`. Hai cửa sổ mở ra (backend 8080, frontend 4200); đợi khoảng 30 giây rồi vào http://localhost:4200.
- **Dừng:** đóng hai cửa sổ đó, hoặc bấm đúp `stop-project.bat`.
- **Chạy riêng từng phần:** `run-backend.bat`, `run-frontend.bat`. Nếu chưa có `node_modules`, `run-frontend.bat` tự chạy `npm install`.

### 4.2. Chạy bằng lệnh

**Backend** (terminal thứ nhất):

```bash
cd backend
mvn spring-boot:run
```

Thấy dòng `Tomcat started on port 8080` là backend đã chạy. Kiểm tra bằng cách mở http://localhost:8080/api/rooms: nếu trả về JSON danh sách phòng thì kết nối CSDL đã thành công.

Nếu máy không có Maven trong PATH, dùng Maven đi kèm IntelliJ (PowerShell):

```powershell
$env:JAVA_HOME="$env:LOCALAPPDATA\Programs\IntelliJ IDEA\jbr"
cd backend
& "$env:LOCALAPPDATA\Programs\IntelliJ IDEA\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" spring-boot:run
```

Cũng có thể mở thư mục `backend/` bằng IntelliJ IDEA rồi chạy lớp `HotelApplication`. Nhớ bật Annotation Processing cho Lombok.

**Frontend** (terminal thứ hai, backend vẫn để chạy):

```bash
cd frontend-angular
npm install        # chỉ cần lần đầu hoặc khi package.json thay đổi
npx ng serve       # hoặc: npm start
```

Mở trình duyệt: http://localhost:4200

### 4.3. Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | admin@gmail.com | 123456 |
| Khách hàng | an@gmail.com | 123456 |

### 4.4. Test API

Mở `backend/api-test.http` bằng REST Client (VS Code) hoặc HTTP Client (IntelliJ) để gửi thử các request.

---

## 5. Triển khai (build bản chạy thật)

**Backend:** đóng gói thành file JAR.

```bash
cd backend
mvn clean package
java -jar target/hotel-1.0.0.jar
```

**Frontend:** build ra file tĩnh.

```bash
cd frontend-angular
npm install
npx ng build       # kết quả nằm trong dist/frontend-angular/browser
```

Đưa thư mục `dist/frontend-angular/browser` lên một web server tĩnh như Nginx hoặc IIS. Cấu hình server để mọi đường dẫn không phải file đều trả về `index.html`, vì Angular tự định tuyến phía trình duyệt.

**Khi đổi địa chỉ hoặc cổng, phải sửa đồng bộ các chỗ sau:**

| Thay đổi | Cần sửa |
|---|---|
| Địa chỉ/cổng backend | `server.port` trong `application.properties` **và** `BACKEND_URL` trong `frontend-angular/src/app/core/api.ts` |
| Địa chỉ/cổng frontend | Thêm địa chỉ mới vào `allowedOrigins(...)` trong `WebConfig.addCorsMappings`, nếu không trình duyệt sẽ chặn request do CORS |
| Máy chủ CSDL, tài khoản SQL | `spring.datasource.url`, `username`, `password` |

**Lưu ý khi triển khai:**
- Đăng nhập dùng Session lưu trong bộ nhớ backend. Khởi động lại backend thì mọi phiên đăng nhập bị mất và người dùng phải đăng nhập lại. Phiên cũng tự hết hạn sau 2 giờ không thao tác.
- Sao lưu thư mục `backend/uploads/` cùng với CSDL, vì ảnh phòng tải lên được lưu ở đó.
- Đổi mật khẩu `hotel_user` và mật khẩu các tài khoản mẫu trước khi đưa lên môi trường thật.
- Có thể tắt `spring.jpa.show-sql` để log gọn hơn.

---

## 6. Lỗi thường gặp

| Lỗi | Cách khắc phục |
|---|---|
| `Login failed for user 'hotel_user'` | Bật Mixed Mode trong Server Properties → Security rồi khởi động lại dịch vụ. Nếu login `hotel_user` đã có sẵn với mật khẩu khác (script chỉ tạo khi chưa có), chạy `ALTER LOGIN hotel_user WITH PASSWORD = 'Hotel@123456';` |
| `The TCP/IP connection to the host localhost, port 1433 has failed` | Bật TCP/IP cổng 1433 trong SQL Server Configuration Manager, hoặc sửa `spring.datasource.url` |
| `Cannot open database "hotel_booking"` | Chưa tạo DB: chạy `database.sql` |
| `Invalid column name` / lỗi trạng thái COMPLETED | DB tạo từ bản cũ: chạy `migration_v2.sql` |
| `Port 8080/4200 is already in use` | Chạy `stop-project.bat`, hoặc dùng lệnh PowerShell bên dưới |
| `cannot find symbol getXxx()` khi biên dịch | Cài plugin Lombok, bật Settings → Build → Compiler → Annotation Processors |
| `'mvn'` / `'ng'` is not recognized | Dùng Maven đi kèm IntelliJ (mục 4.2); với Angular, chạy `npx ng serve` sau `npm install` |
| Web báo “Không kết nối được tới server” | Backend chưa chạy, hoặc cổng frontend chưa có trong `allowedOrigins` |
| Đang dùng thì bị yêu cầu đăng nhập lại | Backend vừa khởi động lại hoặc Session đã hết hạn: đăng nhập lại |
| Ảnh phòng mẫu không hiển thị | Ảnh mẫu là link online: cần có Internet, hoặc tải ảnh mới trong trang quản trị |
| Tải ảnh lên bị lỗi | Chỉ nhận file ảnh dung lượng không quá 5MB |

Lệnh tắt tiến trình đang chiếm cổng 8080 hoặc 4200 (PowerShell):

```powershell
Get-NetTCPConnection -LocalPort 8080,4200 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

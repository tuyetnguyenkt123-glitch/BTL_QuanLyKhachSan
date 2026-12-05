# Sunrise Hotel – Ứng dụng đặt phòng khách sạn

Fullstack: **Spring Boot 3.5 (Java 17)** + **Angular 22 (TypeScript)** + **SQL Server 2022**.

| Thành phần | Thư mục | Địa chỉ |
|---|---|---|
| Backend (REST API) | `backend/` | http://localhost:8080/api |
| Frontend | `frontend-angular/` | http://localhost:4200 |
| Database | `database.sql` | SQL Server `localhost:1433`, DB `hotel_booking` |

## 1. Cài đặt cần có

- JDK 17 trở lên (hoặc dùng JDK có sẵn trong IntelliJ IDEA)
- Maven 3 (hoặc Maven có sẵn trong IntelliJ IDEA)
- Node.js 20+ và npm
- SQL Server 2022 (bật đăng nhập SQL Server Authentication, cổng TCP 1433)

## 2. Tạo database (chỉ làm 1 lần)

1. Mở SQL Server Management Studio (hoặc `sqlcmd`) bằng tài khoản quản trị.
2. Chạy file `database.sql` → tạo DB `hotel_booking`, 5 bảng và dữ liệu mẫu.
3. Tạo tài khoản đăng nhập cho ứng dụng (đúng với `backend/src/main/resources/application.properties`):

```sql
CREATE LOGIN hotel_user WITH PASSWORD = 'Hotel@123456';
USE hotel_booking;
CREATE USER hotel_user FOR LOGIN hotel_user;
ALTER ROLE db_owner ADD MEMBER hotel_user;
```

> DB đã tạo từ bản cũ (chưa có trạng thái COMPLETED, bảng reviews, notifications) → chạy thêm `migration_v2.sql`, dữ liệu cũ được giữ nguyên.

## Chạy nhanh trên Windows

- **Chạy cả project:** bấm đúp `run-project.bat` → mở 2 cửa sổ (backend 8080, frontend 4200), đợi ~30 giây rồi vào http://localhost:4200
- **Dừng:** đóng 2 cửa sổ đó hoặc bấm đúp `stop-project.bat`
- Chạy riêng từng phần: `run-backend.bat`, `run-frontend.bat`

Cách chạy thủ công bằng lệnh ở mục 3 và 4 bên dưới.

## 3. Chạy backend

```bash
cd backend
mvn spring-boot:run
```

Thấy dòng `Tomcat started on port 8080` là chạy xong. Kiểm tra nhanh: mở http://localhost:8080/api/rooms.

Không có Maven trong PATH (Windows, dùng bản đi kèm IntelliJ) – chạy trong PowerShell:

```powershell
$env:JAVA_HOME="$env:LOCALAPPDATA\Programs\IntelliJ IDEA\jbr"
cd backend
& "$env:LOCALAPPDATA\Programs\IntelliJ IDEA\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" spring-boot:run
```

Hoặc mở thư mục `backend/` bằng IntelliJ → chạy class `HotelApplication`.

## 4. Chạy frontend

Mở **cửa sổ terminal thứ 2** (backend vẫn để chạy):

```bash
cd frontend-angular
npm install        # chỉ cần lần đầu (hoặc khi package.json thay đổi)
npx ng serve       # hoặc: npm start
```

Mở trình duyệt: http://localhost:4200

## 5. Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | admin@gmail.com | 123456 |
| Khách hàng | an@gmail.com | 123456 |

## 6. Dừng / chạy lại

- Dừng: bấm `Ctrl + C` ở từng cửa sổ terminal.
- Chạy lại: làm lại bước 3 và 4 (không cần tạo lại database, không cần `npm install` lại).
- Báo lỗi cổng đã bị dùng (`Port 8080/4200 is already in use`): còn tiến trình cũ đang chạy → tắt nó (PowerShell):

```powershell
Get-NetTCPConnection -LocalPort 8080,4200 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

- Sau khi backend khởi động lại, phiên đăng nhập cũ mất → đăng nhập lại trên web.

## 7. Test API

- `backend/api-test.http` – bộ request test API (REST Client trong VS Code / IntelliJ)

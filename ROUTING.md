# Router và đăng nhập

| Đường dẫn | Màn hình | Quyền |
| --- | --- | --- |
| `/` | Trang chủ | Công khai |
| `/catalog`, `/products` | Danh sách và bộ lọc sản phẩm | Công khai |
| `/product/:id`, `/products/:id` | Chi tiết sản phẩm | Công khai |
| `/categories` | Chuyển đến danh mục trong catalog | Công khai |
| `/login`, `/register` | Đăng nhập, đăng ký | Khách chưa đăng nhập |
| `/register/verify` | Xác thực OTP đăng ký | Có `pendingEmail` từ bước đăng ký |
| `/forgot-password` | Nhận OTP và đặt lại mật khẩu | Khách chưa đăng nhập |
| `/admin`, `/admin/dashboard` | Bảng điều khiển | ADMIN |
| `/admin/products` | Quản lý sản phẩm | ADMIN |
| `/admin/categories` | Quản lý danh mục | ADMIN |
| `/forbidden` | Thông báo không có quyền | Công khai |
| Đường dẫn khác | Không tìm thấy trang | Công khai |

`BrowserRouter` chỉ được tạo trong `main.jsx`. `AuthProvider` dùng `data.user` từ API đăng nhập và xác nhận phiên qua `GET /api/users/me` khi tải lại trang; không lấy quyền từ dữ liệu user lưu trên trình duyệt. Backend tiếp tục kiểm tra quyền của mọi API quản trị.

Sau đăng nhập, ADMIN đến `/admin`, USER đến `/`. Nếu đã mở trang được bảo vệ trước khi đăng nhập, ứng dụng trở lại trang đó khi vai trò cho phép. Header dùng chung cập nhật tài khoản ngay sau đăng nhập/đăng xuất. Khi làm mới token thất bại, phiên trên frontend được xóa.

Menu chỉ dẫn đến các màn hình hiện có. Các màn hình đơn hàng, giỏ hàng, hồ sơ và các mục quản trị khác chưa có trong frontend này.

## Kiểm tra

Chạy `npm run build`, sau đó `npm run test:router`. Bài kiểm tra mở Chromium ở chế độ headless và giả lập API theo cấu trúc backend để kiểm tra router, quyền, đăng xuất, khôi phục/làm mới phiên và liên kết trang chủ. Bài kiểm tra không thay thế kiểm thử với backend và dịch vụ email thật.

Trên Windows, script tự tìm Edge hoặc Chrome. Có thể đặt biến môi trường `CHROME_PATH` trỏ tới trình duyệt Chromium khác. Các cổng `5181` và `9243` cần trống. Script dùng hồ sơ trình duyệt tạm và xóa sau khi chạy.

Khi phát hành, cấu hình máy chủ trả về `index.html` cho các đường dẫn frontend để tải lại URL trực tiếp vẫn hoạt động. Khi API ở máy chủ khác, đặt `VITE_API_BASE_URL` trước khi build; môi trường dev hiện dùng proxy `/api` tới `http://localhost:8080`.

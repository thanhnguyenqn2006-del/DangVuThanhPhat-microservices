# Lab 05 – Câu D: Giao diện React và xác thực JWT

## 1. Giao diện người dùng

Frontend sử dụng React + Vite và được tổ chức theo cấu trúc:

```text
src/
├── assets/
├── components/
├── context/
├── layouts/
├── pages/
├── routes/
├── services/
└── utils/
```

Giao diện gồm:

- Trang đăng nhập `/login`.
- Trang đăng ký `/register`.
- Trang từ chối truy cập `/forbidden`.
- Bảo vệ toàn bộ route `/admin/*` theo role `ADMIN`.
- Nút đăng nhập, đăng ký, tên người dùng và đăng xuất trên Header.
- Giao diện thích ứng màn hình desktop và mobile.

## 2. Authentication Context

`AuthContext` lưu thông tin đăng nhập vào `localStorage` bằng key `milk_tea_auth`:

```json
{
  "token": "JWT_TOKEN",
  "user": {
    "id": 1,
    "username": "admin",
    "fullName": "Quản trị viên",
    "role": "ADMIN"
  }
}
```

`ProtectedRoute` kiểm tra:

- Chưa đăng nhập: chuyển sang `/login`.
- Sai role: chuyển sang `/forbidden`.
- Đã đăng nhập với role đúng: cho phép truy cập route con.

## 3. Auth Service JWT

Auth Service chạy tại cổng `8084`:

| API | Phương thức | Quyền |
|---|---|---|
| `/api/auth/register` | POST | Public |
| `/api/auth/login` | POST | Public |
| `/api/auth/me` | GET | JWT hợp lệ |

JWT payload chứa:

- `sub`: username.
- `role`: `ADMIN` hoặc `USER`.
- `fullName`: họ tên người dùng.
- `iat`: thời điểm phát hành.
- `exp`: thời điểm hết hạn.

Tài khoản khởi tạo:

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | `ADMIN` |
| `user` | `user123` | `USER` |

## 4. Axios interceptor

Frontend cấu hình `Authorization: Bearer <token>` cho tất cả request đến Product, Order, Inventory và Auth Service.

Biến môi trường frontend tùy chọn:

```text
VITE_AUTH_API_URL=http://localhost:8084/api
VITE_PRODUCT_API_URL=http://localhost:8081/api
VITE_ORDER_API_URL=http://localhost:8082/api
VITE_INVENTORY_API_URL=http://localhost:8083/api
```

## 5. Kịch bản kiểm tra

### Truy cập hợp lệ

1. Truy cập `/login`.
2. Đăng nhập bằng `admin/admin123`.
3. Vào `/admin` và thực hiện quản lý.
4. Gọi `/api/auth/me` kèm Bearer token, nhận HTTP `200`.

### Thiếu token

1. Gọi `/api/auth/me` không có `Authorization`.
2. Kết quả bị từ chối (`401/403` do Spring Security).

### Token sai

1. Gửi header `Authorization: Bearer abcxyz`.
2. Filter xóa context xác thực và request không truy cập được API bảo vệ.

### Sai role

1. Đăng nhập bằng tài khoản `user/user123`.
2. Truy cập `/admin`.
3. Frontend chuyển sang `/forbidden`.

### Sai dữ liệu đăng ký hoặc đăng nhập

- Username trùng: HTTP `400`, message tài khoản đã tồn tại.
- Thiếu trường hoặc mật khẩu dưới 6 ký tự: HTTP `400` kèm validation errors.
- Sai mật khẩu: HTTP `400`, không trả chi tiết tài khoản nhạy cảm.

## 6. Biến môi trường backend

```text
JWT_SECRET=chuoi-bi-mat-it-nhat-32-byte
JWT_EXPIRATION_MS=86400000
MYSQL_PASSWORD=mat-khau-mysql
```

Không commit JWT secret hoặc mật khẩu database vào Git.

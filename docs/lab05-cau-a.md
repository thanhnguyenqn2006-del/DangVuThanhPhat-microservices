# Lab 05 – Câu A: Rà soát kiến trúc và cấu trúc dự án

## 1. Kiểm tra kiến trúc hệ thống

### 1.1 Business Microservices hiện có

| Microservice | Cổng | Cơ sở dữ liệu | Chức năng chính | REST API |
|---|---:|---|---|---|
| Product Service | 8081 | `product_db` (MySQL) | Danh mục, sản phẩm, topping | `/api/categories`, `/api/products`, `/api/toppings` |
| Order Service | 8082 | `order_db` (SQL Server) | Giỏ hàng, đơn hàng, chi tiết đơn hàng | `/api/orders`, `/api/cart` |
| Inventory Service | 8083 | `inventory_db` (MySQL) | Nguyên liệu, tồn kho, phiếu nhập/xuất | `/api/ingredients`, `/api/stock-transactions` |

Hệ thống hiện có 3 Business Microservices. Số lượng này chưa đạt mục tiêu đề xuất 4–6 service; cần bổ sung **Authentication/Authorization Service** khi triển khai các câu tiếp theo của Lab 05.

### 1.2 Kiến trúc tổng thể

```mermaid
flowchart LR
    C[React / REST & HTTP] -->|REST API| P[Product Service<br/>8081]
    C -->|REST API| O[Order Service<br/>8082]
    C -->|REST API| I[Inventory Service<br/>8083]

    O -->|RestClient| P
    O -->|RabbitMQ Producer| MQ[RabbitMQ Message Broker]
    MQ -->|OrderPlacedMessage| I

    P --> DBP[(product_db)]
    O --> DBO[(order_db)]
    I --> DBI[(inventory_db)]

    subgraph Target[Kiến trúc mục tiêu]
        A[Auth Service<br/>Đăng nhập / JWT / phân quyền]
    end

    C -.->|JWT| A
    A -.-> P
    A -.-> O
    A -.-> I
```

### 1.3 Giao tiếp đồng bộ

- Order Service sử dụng Spring `RestClient` để lấy dữ liệu sản phẩm và topping từ Product Service.
- Giao tiếp REST qua HTTP/JSON.
- CORS được cấu hình cho frontend tại cổng `5173`.

### 1.4 Giao tiếp bất đồng bộ

- Order Service là Producer của RabbitMQ.
- Inventory Service là Consumer của RabbitMQ.
- Exchange: `order.exchange`.
- Queue: `inventory.order.queue`.
- Routing key: `order.placed`.
- Dữ liệu truyền tải là Java Record được Jackson chuyển sang JSON.

### 1.5 Cơ sở dữ liệu

Mỗi Business Service hiện quản lý cơ sở dữ liệu độc lập:

- Product Service: MySQL `product_db`.
- Order Service: SQL Server `order_db`.
- Inventory Service: MySQL `inventory_db`.

Các database không được chia sẻ trực tiếp giữa services. Đây là mô hình Database per Service.

## 2. Kiểm tra cấu trúc từng service

Cả ba service đều sử dụng Spring Boot 3.3.5, Java 21 và cấu trúc chuẩn:

```text
config/         Cấu hình CORS, RestClient, RabbitMQ
controller/     REST Controller
dto/            Request/Response và Message Record
entity/         JPA Entity
repository/     Spring Data JPA Repository
service/        Xử lý nghiệp vụ
messaging/      Producer / Consumer
client/         REST client gọi service khác
exception/      Exception và global handler
```

Các thành phần cần hoàn thiện theo Lab 05:

- Thêm Authentication/Authorization Service hoặc module xác thực dùng chung.
- Thêm Spring Security và JWT cho các API cần bảo vệ.
- Phân quyền theo Role: `ADMIN`, `USER`/`CLIENT`.
- Thêm cấu hình secret bằng biến môi trường.
- Bổ sung security test và kiểm tra từ chối truy cập.

## 3. Kiểm tra Package, Dependency và cấu trúc mã

- Có đủ Maven wrapper? Hiện dự án chưa có `mvnw`; máy phát triển có thể cần cài Maven.
- Dự án có package bằng tên miền `com.example` và phân lớp controller/service/repository.
- Các service đã tách riêng file `pom.xml`, source và cấu hình.
- Frontend React nằm độc lập trong thư mục `frontend`.
- Không theo dõi `target/` và file `.env` nhạy cảm.

## 4. Kết quả rà soát nguồn

- Không phát hiện các class Java dùng Spring Security hoặc JWT.
- Không phát hiện Auth Service riêng.
- REST API hiện tại chưa có cơ chế xác thực thống nhất.
- Đã có REST giao tiếp giữa Order và Product services.
- Đã có RabbitMQ Producer/Consumer.
- Chưa có service discovery/API gateway, nhưng không bắt buộc trong phạm vi Lab 05 hiện tại.

## 5. Công việc chuẩn bị cho các câu Lab 05 tiếp theo

1. Tạo Auth Service hoặc tích hợp Spring Security vào hệ thống.
2. Thiết kế tài khoản, role và JWT payload.
3. Cấu hình bảo vệ API theo role.
4. Tạo trang đăng nhập và đăng ký trên frontend.
5. Gắn JWT vào Axios interceptor.
6. Kiểm thử truy cập hợp lệ, thiếu token, sai token và sai role.
7. Cập nhật tài liệu kiến trúc, sơ đồ và hướng dẫn chạy.

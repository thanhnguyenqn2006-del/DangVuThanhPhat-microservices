# Hệ Thống Microservices Quản Lý Quán Trà Sữa (Milk Tea Shop)

Đồ án môn học: Lập trình Web 3 – Spring Boot & Microservices (Lab 02)
Sinh viên thực hiện: **Đặng Vũ Thành Phát** - MSSV: **2124110103**

---

## 🏗️ Cấu trúc các Microservices (Backend):
Hệ thống bao gồm 3 Business Microservices độc lập:

1. **`product-service` (Service 1 - Menu / Sản phẩm)**
   - **Cổng:** `8081`
   - **Hệ quản trị CSDL:** MySQL (`product_db`)
   - **Chức năng:** Quản lý danh mục đồ uống (`categories`), món trà sữa (`products`), và danh sách topping (`toppings`).
   - **APIs:** `/api/categories`, `/api/products`, `/api/toppings`

2. **`order-service` (Service 2 - Đơn hàng & Giỏ hàng)**
   - **Cổng:** `8082`
   - **Hệ quản trị CSDL:** Microsoft SQL Server (`order_db`)
   - **Chức năng:** Quản lý giỏ hàng (`cart_items`), đặt hàng (`orders`), và chi tiết ly trà sữa kèm Size, % Đường, % Đá, Topping (`order_items`).
   - **APIs:** `/api/orders`, `/api/cart`

3. **`inventory-service` (Service 3 - Quản lý Kho nguyên liệu - Câu F)**
   - **Cổng:** `8083`
   - **Hệ quản trị CSDL:** MySQL (`inventory_db`)
   - **Chức năng:** Quản lý nguyên vật liệu pha chế (`ingredients`: lá trà, sữa, trân châu, ly, ống hút,...), cảnh báo nguyên liệu sắp hết tồn kho (`/low-stock`), và lập phiếu nhập/xuất kho (`stock_transactions`).
   - **APIs:** `/api/ingredients`, `/api/stock-transactions`

---

## 🚀 Hướng dẫn chạy các Service:

### Chạy Service 1 (Product Service):
```bash
cd backend/product-service
mvn spring-boot:run
```

### Chạy Service 2 (Order Service):
```bash
cd backend/order-service
mvn spring-boot:run
```

### Chạy Service 3 (Inventory Service):
```bash
cd backend/inventory-service
mvn spring-boot:run
```

---

## Lab 04 - Tích hợp bất đồng bộ với RabbitMQ

- Đã áp dụng `@Async` cho luồng xử lý email demo.
- Đã cấu hình RabbitMQ Queue, Exchange, Binding và Routing Key.
- Đã gửi/nhận message dạng DTO Record bằng JSON.
- Đã tích hợp `Order Service` gửi thông báo khi tạo đơn hàng.
- Đã tích hợp `Inventory Service` nhận thông báo đơn hàng qua RabbitMQ.
- Đã hoàn thiện giao diện Admin–Client và các API REST cho quản lý sản phẩm, đơn hàng, kho nguyên liệu.

## Lab 05 – Câu A

Tài liệu rà soát kiến trúc, database và giao tiếp giữa các microservices:
[Lab 05 – Câu A](docs/lab05-cau-a.md)

## Lab 05 – Câu B

Tài liệu REST, RabbitMQ, thông báo scheduled và xử lý lỗi liên service:
[Lab 05 – Câu B](docs/lab05-cau-b.md)

## Lab 05 – Câu C

Tài liệu phối hợp RestClient, RabbitMQ và scheduled notifications:
[Lab 05 – Câu C](docs/lab05-cau-c.md)

## Lab 05 – Câu D

Giao diện React, Mock/Real JWT Authentication, role guard và Axios interceptor:
[Lab 05 – Câu D](docs/lab05-cau-d.md)

## Lab 05 – Câu E

Quy trình nghiệp vụ đặt hàng, trạng thái đơn, thanh toán và kho:
[Lab 05 – Câu E](docs/lab05-cau-e.md)

## Lab 05 – Câu F

Checklist kiểm thử technical và business:
[Lab 05 – Câu F](docs/lab05-cau-f.md)

## Lab 05 – Câu G

Mẫu kiểm tra chéo Technical và Business:
[Lab 05 – Câu G](docs/lab05-cau-g-kiem-tra-cheo.md)

## Lab 05 – Câu H

Hướng dẫn cập nhật mã nguồn, tài liệu và checklist lên GitHub:
[Lab 05 – Câu H](docs/lab05-cau-h-cap-nhat-mang-nguon.md)

## Postman Collection

[Postman Collection - Lab 05](docs/HoTenHocVien_MSSV_Postman_Collection.json)

## Yêu cầu tối thiểu Giai đoạn 1

Checklist đối chiếu nhanh CRUD, API liên service, RabbitMQ, giao diện và tiến độ:
[Checklist Giai đoạn 1](docs/giai-doan-1-checklist.md)

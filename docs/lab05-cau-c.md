# Lab 05 – Câu C: Phối hợp REST, RabbitMQ và Scheduled

## 1. Mục tiêu

Câu C kết hợp đồng bộ và bất đồng bộ để kiểm chứng một quy trình xuyên service:

```text
Đơn hàng mới
  -> RabbitMQ Order Service -> Inventory Service
  -> RestClient Inventory Service -> Order Service
  -> xử lý chi tiết sản phẩm trong đơn

Cron @Scheduled
  -> quét low-stock
  -> RabbitMQ Inventory Service -> Order Service
  -> ghi cảnh báo quản trị
```

## 2. Giao tiếp đồng bộ bằng RestClient

Inventory Service sử dụng `RestClient` để gọi `GET /api/orders/{id}` của Order Service.

- Base URL: `http://localhost:8082`
- Cấu hình: `services.order.url`
- DTO nhận dữ liệu: `OrderResponse`, `OrderItemResponse`
- Không truyền trực tiếp JPA Entity qua HTTP.
- Khi Order Service không hoạt động, consumer ném `IllegalStateException` để RabbitMQ không xác nhận message và có thể xử lý lại hoặc chuyển DLQ.

## 3. Giao tiếp bất đồng bộ từ Order sang Inventory

- Exchange: `order.exchange`
- Queue: `inventory.order.queue`
- Routing key: `order.placed`
- Producer: Order Service
- Consumer: Inventory Service
- Payload: `OrderPlacedMessage`

Sau khi nhận message, Inventory Service gọi RestClient lấy chi tiết đơn hàng. Luồng kết hợp này thể hiện vừa có RabbitMQ vừa có REST trong cùng một nghiệp vụ.

## 4. Cảnh báo tồn kho định kỳ

Inventory Service kích hoạt `@Scheduled` để quét nguyên liệu sắp hết hoặc đã hết tồn kho.

```properties
inventory.low-stock.cron=0 */5 * * * *
```

Cron mặc định chạy mỗi 5 phút. Payload `LowStockNotification` được gửi qua:

- Exchange: `inventory.notification.exchange`
- Queue: `inventory.low-stock.queue`
- Routing key: `inventory.low-stock`

Order Service khai báo binding để nhận cảnh báo và ghi log dành cho quản trị.

## 5. Dead Letter Queue

Các message không xử lý được được chuyển sang:

- Exchange: `inventory.dlx`
- Queue: `inventory.dead-letter.queue`
- Routing key: `inventory.dead-letter`

## 6. Kịch bản kiểm tra Postman và RabbitMQ

1. Khởi động RabbitMQ, SQL Server, MySQL và ba service.
2. Gửi `POST /api/orders` trên cổng `8082`.
3. Kiểm tra log Inventory Service nhận `OrderPlacedMessage`.
4. Kiểm tra Inventory Service gọi được `GET /api/orders/{id}` và in ra các dòng món.
5. Dừng Order Service rồi tạo đơn mới; kiểm tra consumer giữ message.
6. Mở RabbitMQ Management và xác nhận exchange, queue, binding và routing key.
7. Chỉnh số lượng nguyên liệu xuống mức thấp hơn `minQuantity`.
8. Chờ cron hoặc đặt cron chạy mỗi phút để kiểm tra queue `inventory.low-stock.queue`.
9. Kiểm tra log Order Service nhận `LowStockNotification`.

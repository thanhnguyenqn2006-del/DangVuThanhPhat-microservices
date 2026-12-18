# Lab 05 – Câu B: REST và RabbitMQ giữa các Microservices

## 1. Giao tiếp đồng bộ bằng REST

Hệ thống sử dụng **Spring RestClient**, không dùng entity nghiệp vụ khi trao đổi dữ liệu.

### Luồng đã triển khai

- `Order Service` gọi `Product Service` để lấy món và topping khi tạo đơn hàng.
- Base URL được cấu hình bằng `services.product.url` trong `application.properties`.
- `ProductResponse` và `ToppingResponse` là DTO Record do backend trao đổi qua HTTP/JSON.
- `GlobalExceptionHandler` của `Order Service` xử lý:
  - `503`: không kết nối được `Product Service`.
  - `404`: tài nguyên ở `Product Service` không tồn tại.
  - `502`: `Product Service` trả lỗi 5xx.

### API kiểm tra bằng Postman

```text
GET http://localhost:8081/api/products/{id}
GET http://localhost:8081/api/toppings/{id}
POST http://localhost:8082/api/orders
```

Kịch bản phải kiểm tra:

1. Product Service hoạt động bình thường: tạo đơn hàng thành công.
2. Dừng Product Service: API tạo đơn trả `503`.
3. Gửi ID sản phẩm/topping không tồn tại: trả `404` hoặc dữ liệu không tìm thấy.
4. Gửi dữ liệu sai: trả `400` với thông báo validation.

## 2. Giao tiếp bất đồng bộ bằng RabbitMQ

### Luồng đơn hàng

| Thành phần | Giá trị |
|---|---|
| Producer | Order Service |
| Exchange | `order.exchange` |
| Queue | `inventory.order.queue` |
| Routing key | `order.placed` |
| Consumer | Inventory Service |
| Dữ liệu | `OrderPlacedMessage` JSON |

Luồng:

```text
Order Service -> order.exchange -> order.placed -> inventory.order.queue -> Inventory Service
```

Producer và Consumer đều dùng `Jackson2JsonMessageConverter` để truyền DTO/Record dưới dạng JSON.

### Luồng cảnh báo tồn kho

| Thành phần | Giá trị |
|---|---|
| Producer | Inventory Service |
| Exchange | `inventory.notification.exchange` |
| Queue | `inventory.low-stock.queue` |
| Routing key | `inventory.low-stock` |
| Dữ liệu | `LowStockNotification` JSON |

Luồng:

```text
@Scheduled -> quét low-stock -> inventory.notification.exchange -> inventory.low-stock -> inventory.low-stock.queue
```

Queue được khai báo durable; Exchange cũng là durable để dữ liệu cấu hình không bị mất khi RabbitMQ khởi động lại.

### Kiểm tra RabbitMQ

1. Tạo một đơn hàng mới.
2. Mở RabbitMQ Management tại `http://localhost:15672`.
3. Kiểm tra exchange `order.exchange`, queue `inventory.order.queue`, binding `order.placed` và message đã được tiêu thụ.
4. Kiểm tra queue `inventory.low-stock.queue` sau chu kỳ scheduled.
5. Có thể dừng Inventory Service rồi tạo đơn để kiểm tra queue giữ message; khởi động lại Consumer để message được xử lý.

## 3. Lịch tự động bằng @Scheduled

`LowStockScheduler` được kích hoạt bằng `@EnableScheduling` trong `InventoryServiceApplication`.

Mặc định cron:

```properties
inventory.low-stock.cron=0 */5 * * * *
```

Cron này quét nguyên liệu sắp hết hoặc hết tồn kho mỗi 5 phút. Với mỗi nguyên liệu, hệ thống tạo `LowStockNotification` và gửi sang RabbitMQ đồng thời ghi log cảnh báo.

API kiểm tra thủ công:

```text
GET http://localhost:8083/api/ingredients/low-stock
```

## 4. Quy tắc đã tuân thủ

- Chỉ dùng một cơ chế REST liên service: Spring `RestClient`, không dùng `FeignClient` đồng thời.
- Trao đổi REST bằng DTO/Record, không gửi Entity/JPA ra ngoài API.
- RabbitMQ dùng Exchange, Queue, Binding, Routing Key và JSON Message Converter.
- Không yêu cầu Eureka/Service Discovery cho phạm vi Lab 05; cấu hình URL qua `application.properties`.
- Xử lý lỗi kết nối và lỗi HTTP của service phụ thuộc bằng `503`, `404`, `502`.
- Cấu hình biến nhạy cảm qua environment hoặc giá trị mặc định trong cấu hình.

## 5. Dead Letter Queue

Inventory Service khai báo `inventory.dlx`, `inventory.dead-letter.queue` và routing key `inventory.dead-letter`. Các queue `inventory.order.queue` và `inventory.low-stock.queue` được cấu hình `x-dead-letter-exchange` và `x-dead-letter-routing-key` để message xử lý lỗi không bị mất mà chuyển sang DLQ để kiểm tra và xử lý lại.

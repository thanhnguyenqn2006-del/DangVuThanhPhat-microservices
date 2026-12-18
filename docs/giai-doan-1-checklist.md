# Checklist yêu cầu tối thiểu – Giai đoạn 1

Cập nhật: 18/12/2026

| STT | Yêu cầu tối thiểu | Trạng thái | Minh chứng trong project |
|---:|---|---|---|
| 1 | CRUD cho tối thiểu 2 Microservice | ✅ Hoàn thành | Product Service: danh mục, sản phẩm, topping; Inventory Service: nguyên liệu, phiếu nhập/xuất; Order Service: giỏ hàng, đơn hàng |
| 1.1 | CRUD danh mục sản phẩm | ✅ Hoàn thành | `CategoryController`, `CategoryService`, `CategoryRepository` |
| 1.2 | CRUD sản phẩm và topping | ✅ Hoàn thành | `ProductController`, `ToppingController` |
| 1.3 | CRUD nguyên liệu và phiếu kho | ✅ Hoàn thành | `IngredientController`, `StockTransactionController` |
| 1.4 | CRUD giỏ hàng và đơn hàng | ✅ Hoàn thành | `CartItemController`, `OrderController` |
| 2 | Ít nhất một nghiệp vụ gọi API giữa Microservices | ✅ Hoàn thành | Order Service gọi Product Service bằng Spring `RestClient`; Inventory Service gọi Order Service bằng `RestClient` |
| 2.1 | Gọi Product để lấy thông tin món/topping | ✅ Hoàn thành | `OrderService` và `ProductClient` |
| 2.2 | Gọi Order để lấy chi tiết đơn từ Inventory | ✅ Hoàn thành | `OrderPlacedConsumer` và `OrderClient` |
| 3 | Message Broker trong ít nhất một nghiệp vụ | ✅ Hoàn thành | RabbitMQ Producer/Consumer cho đơn hàng và cảnh báo tồn kho |
| 3.1 | Gửi thông báo khi tạo đơn | ✅ Hoàn thành | `OrderPlacedProducer` gửi `order.placed` |
| 3.2 | Consumer nhận thông báo đơn hàng | ✅ Hoàn thành | `OrderPlacedConsumer` trong Inventory Service |
| 3.3 | Gửi cảnh báo tồn kho | ✅ Hoàn thành | `LowStockNotificationProducer` và `LowStockScheduler` |
| 4 | Giao diện cơ bản đáp ứng nghiệp vụ | ✅ Hoàn thành | React/Vite: trang thực đơn, giỏ hàng, chi tiết món, theo dõi đơn, quản trị |
| 4.1 | Giao diện Client | ✅ Hoàn thành | `/`, `/products`, `/products/:id`, `/orders`, `/order-success` |
| 4.2 | Giao diện Admin | ✅ Hoàn thành | `/admin/categories`, `/admin/products`, `/admin/toppings`, `/admin/orders`, `/admin/inventory` |
| 4.3 | Giao diện đăng nhập/phân quyền | ✅ Hoàn thành | `/login`, `/register`, `/forbidden` |
| 5 | Checklist chức năng hoàn thành/chưa hoàn thành | ✅ Hoàn thành | Tệp checklist này và `lab05-cau-f-checklist.csv` |

## Danh mục chưa hoàn thành hoặc cần môi trường ngoài

| STT | Nội dung | Trạng thái | Ghi chú |
|---:|---|---|---|
| 1 | Chạy thử RabbitMQ | ⚠️ Cần cấu hình môi trường | Máy hiện chưa phát hiện RabbitMQ native/Docker; source code và cấu hình đã hoàn thành |
| 2 | Chạy thử SQL Server/LocalDB | ⚠️ Cần cấu hình môi trường | Proxy đang mở cổng 1433 nhưng cần xác thực database phù hợp |
| 3 | Kiểm thử end-to-end đầy đủ | ⚠️ Chưa hoàn tất toàn bộ | Frontend build thành công; cần chạy đủ database và RabbitMQ |

## Lưu ý về AI sinh mã nguồn

- Sinh viên cần đọc kỹ các file đã tạo: Controller, Service, Repository, DTO, RabbitMQ Config và React Service.
- Không copy mà không hiểu luồng gọi API, message và vòng đời dữ liệu.
- Trước khi nộp, kiểm tra lại từng chức năng bằng Postman/browser và ghi kết quả trong checklist.

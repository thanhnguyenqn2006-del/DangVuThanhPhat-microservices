# Lab 05 – Câu E: Hoàn thiện quy trình nghiệp vụ chính

## 1. Quy trình đặt hàng

1. Người dùng chọn món, size, đường, đá và topping.
2. Frontend thêm ly sản phẩm vào giỏ hàng và tính tổng tiền.
3. Người dùng nhập tên, số điện thoại, địa chỉ, thanh toán và ghi chú.
4. Frontend gửi `POST /api/orders` với danh sách `OrderItemRequest`.
5. Order Service gọi Product Service qua `RestClient` để lấy giá, tên và trạng thái còn hàng.
6. Order Service tính giá size/topping/số lượng, lưu SQL Server và trả `OrderResponse`.
7. Order Service phát `OrderPlacedMessage` sang RabbitMQ.
8. Inventory Service nhận message và lấy chi tiết đơn qua REST để đối chiếu kho.
9. Frontend chuyển sang trang thành công và cho phép theo dõi đơn.

## 2. Vòng đời trạng thái đơn hàng

```text
PENDING -> PREPARING -> SHIPPING -> COMPLETED
    └──────────────> CANCELLED
```

Luật nghiệp vụ:

- `PENDING` chỉ chuyển sang `PREPARING` hoặc `CANCELLED`.
- `PREPARING` chỉ chuyển sang `SHIPPING` hoặc `CANCELLED`.
- `SHIPPING` chỉ chuyển sang `COMPLETED` hoặc `CANCELLED`.
- `COMPLETED` và `CANCELLED` không chuyển sang trạng thái khác.
- Chỉ xóa đơn ở trạng thái `PENDING` hoặc `CANCELLED`.

## 3. Thanh toán

Các phương thức được hỗ trợ:

- `CASH`
- `MOMO`
- `VNPAY`

Trạng thái thanh toán:

- `UNPAID`
- `PAID`
- `REFUNDED`

Dữ liệu thanh toán được cập nhật từ trang quản trị. Không giả lập thành công cổng thanh toán bên ngoài khi chưa có thông tin giao dịch thật.

## 4. Quy trình kho nguyên liệu

- IMPORT: cộng số lượng tồn và ghi phiếu nhập.
- EXPORT: trừ tồn khi đủ số lượng và ghi phiếu xuất.
- Nếu tồn không đủ: trả lỗi `400`/`ILLEGAL_STATE`.
- Sau nhập/xuất, hệ thống cập nhật trạng thái `IN_STOCK`, `LOW_STOCK` hoặc `OUT_OF_STOCK`.
- Cron quét tồn kho định kỳ và phát cảnh báo qua RabbitMQ.

## 5. Kiểm tra End-to-End

Kịch bản bắt buộc:

1. Chọn món và topping, đặt đơn thành công.
2. Kiểm tra tổng tiền bằng công thức size/topping/số lượng.
3. Kiểm tra trạng thái đơn bắt đầu ở `PENDING`.
4. Thay đổi `PENDING -> PREPARING -> SHIPPING -> COMPLETED`.
5. Thử chuyển trạng thái ngược hoặc nhảy bước: yêu cầu hệ thống từ chối.
6. Tạo phiếu xuất có số lượng vượt tồn: yêu cầu hệ thống từ chối.
7. Tạo phiếu nhập: tồn kho tăng và giao dịch được lưu.
8. Cập nhật thanh toán `UNPAID -> PAID -> REFUNDED`.
9. Hủy đơn trước khi hoàn tất và kiểm tra không thể chuyển trạng thái sau hủy.
10. Kiểm tra giao diện theo dõi đơn bằng mã đơn hàng.

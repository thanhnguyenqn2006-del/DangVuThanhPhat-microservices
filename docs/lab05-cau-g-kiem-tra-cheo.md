# Lab 05 – Câu G: Kiểm tra chéo

## 1. Mục tiêu

Sinh viên thực hiện kiểm tra dự án với ít nhất một nhóm khác bằng checklist technical và business. Kết quả được ghi vào Excel theo mẫu `HoTenHocVien_MSSV.xlsx`.

## 2. Thông tin kiểm tra

- Đối tượng kiểm tra: dự án microservices của nhóm khác.
- Người kiểm tra:
- Nhóm được kiểm tra:
- Ngày kiểm tra:
- Môi trường: Windows / RabbitMQ / SQL Server / MySQL / React.

## 3. Checklist technical

| STT | Nội dung | Mong muốn | Kết quả | Góp ý |
|---:|---|---|---|---|
| 1 | Khởi động đủ các microservice | Không có lỗi startup | Chưa kiểm tra | |
| 2 | Frontend kết nối backend | Load danh sách dữ liệu | Chưa kiểm tra | |
| 3 | Gọi API bằng JWT hợp lệ | HTTP 200 | Chưa kiểm tra | |
| 4 | Gọi API thiếu JWT | HTTP 401/403 | Chưa kiểm tra | |
| 5 | Gọi API bằng JWT sai/hết hạn | Bị từ chối | Chưa kiểm tra | |
| 6 | USER truy cập trang Admin | Chuyển 403/Forbidden | Chưa kiểm tra | |
| 7 | REST giữa các microservice | Dữ liệu liên service đúng | Chưa kiểm tra | |
| 8 | Producer gửi RabbitMQ | Message xuất hiện trong queue | Chưa kiểm tra | |
| 9 | Consumer xử lý RabbitMQ | Log/xử lý nghiệp vụ đúng | Chưa kiểm tra | |
| 10 | Consumer dừng khi có message | Message được giữ/retry | Chưa kiểm tra | |
| 11 | Scheduled low-stock | Cảnh báo tồn kho được gửi | Chưa kiểm tra | |
| 12 | Validation và Exception | HTTP status/message hợp lệ | Chưa kiểm tra | |
| 13 | CRUD của microservice | CRUD hoạt động hoặc báo lỗi hợp lệ | Chưa kiểm tra | |
| 14 | Đăng nhập Mock/Real | Phân quyền đúng | Chưa kiểm tra | |

## 4. Checklist business

| STT | Nghiệp vụ | Mong muốn | Kết quả | Góp ý |
|---:|---|---|---|---|
| 1 | Lập giỏ hàng | Thêm/xóa/cập nhật đúng | Chưa kiểm tra | |
| 2 | Tạo đơn hàng | Trả mã đơn và trạng thái PENDING | Chưa kiểm tra | |
| 3 | Tính tổng tiền | Size+topping+số lượng chính xác | Chưa kiểm tra | |
| 4 | Kiểm tra tồn kho | Không xuất vượt tồn | Chưa kiểm tra | |
| 5 | Phiếu nhập kho | Tồn tăng và lưu giao dịch | Chưa kiểm tra | |
| 6 | Phiếu xuất kho | Tồn giảm và lưu giao dịch | Chưa kiểm tra | |
| 7 | Cập nhật trạng thái đơn | Luồng PENDING→PREPARING→SHIPPING→COMPLETED | Chưa kiểm tra | |
| 8 | Chuyển trạng thái sai | Trả lỗi, không đổi trạng thái | Chưa kiểm tra | |
| 9 | Hủy đơn | Trạng thái CANCELLED hợp lệ | Chưa kiểm tra | |
| 10 | Thanh toán | UNPAID→PAID/REFUNDED đúng | Chưa kiểm tra | |
| 11 | Theo dõi đơn | Tra cứu được bằng mã đơn | Chưa kiểm tra | |
| 12 | Cảnh báo low-stock | Hiển thị nguyên liệu cần nhập bổ sung | Chưa kiểm tra | |

## 5. Phiếu đánh giá

- Điểm mạnh:
- Điểm còn thiếu:
- Lỗi phát hiện:
- Góp ý chỉnh sửa:
- Kết luận: Đạt / Không đạt / Cần sửa.

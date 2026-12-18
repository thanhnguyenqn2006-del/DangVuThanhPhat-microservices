# Lab 05 – Câu F: Kiểm thử hệ thống

Tệp checklist có thể mở bằng Excel: `lab05-cau-f-checklist.csv`.

## Sheet 1 – CRUD

Kiểm tra danh mục, sản phẩm, topping, nguyên liệu, phiếu kho và đơn hàng:

- Tạo dữ liệu hợp lệ.
- Kiểm tra trùng mã/code.
- Cập nhật dữ liệu.
- Xóa dữ liệu có ràng buộc.
- Kiểm tra validation.
- Kiểm tra không truy cập bằng CRU D nếu thiếu quyền.

## Sheet 2 – Technical

Kiểm tra:

1. Các microservice khởi động.
2. Frontend kết nối backend.
3. JWT hợp lệ và hết hạn.
4. Thiếu JWT, sai JWT, sai role.
5. RabbitMQ producer/consumer.
6. RabbitMQ giữ message khi consumer dừng.
7. Scheduled cảnh báo tồn kho.
8. REST/Exception/Validation/Logging.
9. CRUD và Mock Authentication.

## Sheet 3 – Business

Kiểm tra quy trình đặt hàng đến hoàn thành:

1. Lập giỏ hàng.
2. Tạo đơn hàng.
3. Kiểm tra tổng tiền.
4. Kiểm tra tồn kho.
5. Nhập/xuất kho.
6. Cập nhật trạng thái và thanh toán.
7. Hủy đơn.
8. Gửi lại/xem lại đơn bằng tracking code.

## Ghi chú

- Ô `Đạt/Góp ý` nên ghi `Đạt`, `Không đạt`, hoặc `Góp ý`.
- Tên file Excel khi nộp có thể đặt theo mẫu: `HoTenHocVien_MSSV.xlsx`.

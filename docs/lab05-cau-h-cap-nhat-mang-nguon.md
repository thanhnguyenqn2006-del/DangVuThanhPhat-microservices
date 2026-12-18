# Lab 05 – Câu H: Cập nhật mã nguồn lên GitHub

## 1. Thông tin repository

- Repository: `https://github.com/thanhnguyenqn2006-del/DangVuThanhPhat-microservices`
- Nhánh chính: `main`
- Tài khoản GitHub nhóm:
- Ngày cập nhật:

## 2. Nội dung README bắt buộc

README repository cần có:

- Họ tên sinh viên và MSSV.
- Danh sách Microservice và cổng.
- Cơ sở dữ liệu từng service.
- Chức năng và REST API.
- Hướng dẫn chạy backend/frontend.
- Hướng dẫn RabbitMQ và SQL/MySQL.
- Danh sách tài liệu Câu A→H.
- Checklist Giai đoạn 1.
- Checklist kiểm thử.

## 3. Tài liệu cần nộp

- `README.md`.
- Tài liệu đánh giá kiến trúc Câu A.
- Tài liệu Câu B/C/D/E.
- Checklist Câu F dưới dạng Excel hoặc CSV.
- Phiếu kiểm tra chéo Câu G dưới dạng Excel.
- Postman Collection.
- Link GitHub repository.

## 4. Quy trình Git

```bash
git status
git add .
git diff --cached --stat
git diff --cached --check
git commit -m "feat(lab05): complete project submission"
git push origin main
```

Không commit:

- `target/`.
- `.env` chứa mật khẩu.
- JWT secret thật.
- Database password thật.
- Thư mục IDE hoặc build cache.

## 5. Kiểm tra trước nộp

- Truy cập đúng link GitHub public.
- Không còn file nhạy cảm trong lịch sử commit.
- README hiển thị tên, MSSV và cấu trúc hệ thống.
- Các tài liệu Câu A→H đều có trong thư mục `docs/`.
- Checklist Excel/CSV đã cập nhật kết quả.
- Postman Collection đã export và commit.
- Frontend build được bằng `npm run build`.
- Các service có thể build bằng Maven.

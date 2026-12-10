# Công đoàn phường Sài Gòn — Full-Stack Web Portal (React/Vite + Fastify + PostgreSQL)

Ứng dụng web đầy đủ (Full-stack) của **Công đoàn phường Sài Gòn**, sử dụng **React/Vite + TypeScript** (frontend) và **Fastify + PostgreSQL** (`server/`).

## Các phân khu & chức năng chính
- **Xác thực & Hồ sơ cá nhân (`/ho-so`)**: Đăng ký, đăng nhập (JWT + bcrypt), thẻ đoàn viên điện tử, tải ảnh đại diện, gửi xác thực đoàn viên, đổi mật khẩu, theo dõi toàn bộ hoạt động cá nhân.
- **Công đoàn**: Trang chủ (kèm Trợ lý AI truy vấn PostgreSQL), Tư vấn pháp luật, Đăng ký tham gia Công đoàn & tra cứu hồ sơ, Đoàn viên nêu gương, Đăng ký học chứng chỉ, Sự kiện, Phúc lợi, Phản ánh & khảo sát, Đặt dịch vụ công đoàn, Văn bản & biểu mẫu (tải file), Tin tức & thông báo, Giới thiệu.
- **Cộng đồng**: Bảng tin (Video & ảnh dọc 9:16 + Bài viết kèm trình soạn thảo kéo-thả nhiều ảnh, chọn nhóm, hashtag, thích, bình luận, xóa bài), Thông báo.
- **Chợ Công đoàn**: Chợ Công đoàn (tải ảnh sản phẩm), Việc làm (nộp CV), Đặt dịch vụ (kiểm tra khung giờ trống thời gian thực), Quà tặng & ưu đãi.
- **Quản trị (`/quan-tri`)**: Đăng nhập cán bộ quản trị, KPI & biểu đồ hoạt động 6 tháng, hàng chờ kiểm duyệt thống nhất, quản lý & xác thực đoàn viên, xuất CSV, phát hành thông báo / tin tức / sự kiện.

## Chạy phát triển cục bộ
```bash
# Backend (PostgreSQL)
pnpm --dir server install
pnpm --dir server db:migrate
pnpm --dir server db:seed
pnpm --dir server dev

# Frontend
pnpm install
pnpm dev
```

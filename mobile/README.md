# Ứng dụng Di động iOS & Android — Công đoàn phường Sài Gòn

Ứng dụng di động đa nền tảng (**iOS & Android Native**) xây dựng bằng **Expo SDK 58 + React Native + TypeScript + Expo Router**, đồng bộ 100% nhận diện thương hiệu của website Công đoàn phường Sài Gòn và kết nối trực tiếp hệ thống Backend Fastify + PostgreSQL (`https://truongcongdoan.tafidev.online/api`).

## Cấu trúc chính
- `app/(tabs)/`: 5 tab chính với thanh điều hướng nổi và nút Trợ lý AI ở giữa (`Trang chủ`, `Cộng đồng`, `Hỏi AI`, `Chợ & Ưu đãi`, `Cá nhân`).
- `app/auth.tsx`, `app/ai-chat.tsx`, `app/search.tsx`, `app/compose-post.tsx`, `app/compose-reel.tsx`: các màn hình modal chuẩn native.
- `app/modules/`: đầy đủ 11 phân khu chuyên sâu (`laws`, `membership`, `honorees`, `courses`, `events`, `welfare`, `feedback`, `documents`, `news`, `about`, `admin`).
- `src/theme/`, `src/api/`, `src/context/`, `src/components/`: Design System Light/Dark mode (`Be Vietnam Pro`), REST API Client + SecureStore + upload ảnh/video trực tiếp lên PostgreSQL, và bộ UI Kit tái sử dụng.

## Cài đặt & Chạy phát triển

```bash
cd mobile
npm install
```

(Tùy chọn) Tạo tệp `.env` từ `.env.example` nếu muốn trỏ sang backend khác:
```bash
cp .env.example .env
# EXPO_PUBLIC_API_ORIGIN=https://truongcongdoan.tafidev.online
```

Chạy máy chủ Expo:
```bash
npm run start        # Quét QR bằng ứng dụng Expo Go hoặc Development Build
npm run ios          # Mở trên iOS Simulator (yêu cầu macOS + Xcode)
npm run android      # Mở trên Android Emulator (yêu cầu Android Studio)
npm run web          # Xem nhanh trên trình duyệt
```

## Kiểm tra chất lượng & Build đóng gói iOS / Android (EAS Build)

```bash
npm run typecheck    # Kiểm tra TypeScript strict
npm run export:all   # Xuất bundle kiểm chứng đồng thời iOS + Android + Web
```

Build cài đặt thực tế cho điện thoại (không cần cài Xcode / Android Studio cục bộ):
```bash
npx eas-cli login
npx eas-cli build --platform android --profile preview      # Xuất file .apk cài trực tiếp Android
npx eas-cli build --platform ios --profile preview          # Build nội bộ iOS / TestFlight
npx eas-cli build --platform all --profile production       # Build chuẩn App Store (.ipa) & Google Play (.aab)
```

## Tài khoản đoàn viên mẫu
- **Số điện thoại:** `0901234567`
- **Mật khẩu:** `CongDoan@2026`
- **Cán bộ / Quản trị:** sử dụng tài khoản `ADMIN_USERNAME` / `ADMIN_PASSWORD` trên máy chủ backend.

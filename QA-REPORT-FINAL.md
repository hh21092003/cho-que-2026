# QA-REPORT-FINAL.md — CHỢ QUÊ 2026

Ngày kiểm thử: 30/11/2026 (ICT).
Môi trường kiểm thử: Next.js `14.2.35` production build (`npm run build && npm run start`), Node `v24.16.0`, trình duyệt thật **Google Chrome** (headless via Playwright Core, `deviceScaleFactor: 2`).

---

## 1. Tổng hợp kết quả kiểm thử

| Hạng mục kiểm thử | Trạng thái | Chi tiết xác minh |
|---|---|---|
| TypeScript check (`npx tsc --noEmit`) | **PASS** | Exit code 0, không lỗi kiểu dữ liệu. |
| Production build (`npm run build`) | **PASS** | Build sạch 8/8 route (`/`, `/boi-kieu`, `/co-phuc`, `/api/portrait`, `/icon.svg`, `/_not-found`), 0 cảnh báo lint/type. |
| Điều hướng `/` → `/boi-kieu` và 2 route trực tiếp | **PASS** | Truy cập `/` tự chuyển hướng sang `/boi-kieu`; `/boi-kieu` và `/co-phuc` phản hồi 200. |
| Chuyển đổi 2 tab (`Lộc Kiều` ↔ `Việt Phục`) | **PASS** | Chuyển mượt, cập nhật đúng `aria-current="page"` và dải màu nhận diện đỏ/xanh. |
| Responsive & Horizontal Overflow (7 viewports) | **PASS** | `scrollWidth <= innerWidth` trên cả 7 mức: **360px, 375px, 390px, 430px, 768px, 1024px, 1440px** cho cả 2 tính năng. |
| Typography & Nạp font thật (`SVN-Gilroy` + `Noto Serif TC`) | **PASS** | Đã xác nhận `document.fonts` nạp thành công `SVN-Gilroy` (400–500 Medium, 600–700 SemiBold), `Noto Serif` (400, 600), `Noto Serif Display` (700) và **`Noto Serif TC` (700)**. |
| Ảnh màu cổ phục Nam & Nữ chất lượng cao (`≥ 300px`) | **PASS** | Đủ 6 ảnh màu `vf01-03-female.jpg` và `vf01-03-male.jpg` hiển thị sắc nét đúng độ phân giải gốc **`720×960px`** (`naturalWidth: 720`, `naturalHeight: 960`), chuyển đổi Nữ/Nam mượt, gửi đúng `gender` lên `/api/portrait` và dùng ảnh trang phục màu + ảnh gương mặt người dùng làm 2 ảnh tham chiếu cho AI. |
| Lọc sạch nội dung phòng thủ / nội bộ | **PASS** | Kiểm tra tự động trên cả `/boi-kieu`, `/co-phuc` và 3 ảnh PNG xuất ra: 0 lần xuất hiện `"Nguồn câu đối"`, `"EDU-"`, `"Gia đình"`, `"Nhóm G2"`, `"không phán quyết"`, `"CC BY-SA"`. |
| Contrast WCAG AA | **PASS** | Chữ chính 14.5:1, chữ phụ 8.6:1, chữ chú thích 6.1:1, Đỏ Son 7.4:1, Xanh Chàm 10.1:1 (đều vượt chuẩn ≥ 4.5:1). |
| Touch targets tối thiểu 44px (đo ở 360px) | **PASS** | Tab `157×44px`, ô lĩnh vực `142×102px`, input `294×48px`, nút chính `294×52px`, nút chụp/tải ảnh `142×48px`, thẻ cổ phục `91×203px`. |
| Keyboard navigation & Focus states | **PASS** | Di chuyển bằng phím `Tab` hợp lý theo thứ tự trực quan; xác nhận `:focus-visible` hiển thị rõ nét, có skip-link và `scroll-padding-top`. |
| Reduced motion (`prefers-reduced-motion: reduce`) | **PASS** | Gieo quẻ hiển thị kết quả tức thì (`117ms`, bỏ qua độ trễ 820ms); CSS tắt toàn bộ animation. |
| Lộc Kiều: gieo quẻ đủ 6 lĩnh vực | **PASS** | Kiểm thử trực tiếp cả 6 nhóm (`EDU`, `LOV`, `CAR`, `WEA`, `PEA`, `FUT`), hiển thị đúng thơ, luận giải, lời khuyên, đại tự và đủ 14 chữ Hán câu đối (vế dưới trái / vế trên phải). |
| Xuất 2 ảnh PNG Lộc Kiều | **PASS** | Xuất thực tế `loc-kieu-*.png` và `cau-doi-*.png` kích thước đúng `1080×1350`, đọc kiểm bằng mắt: đầy đủ dấu tiếng Việt, chữ Hán `Noto Serif TC`, không tràn khung, không còn URL dài. |
| Việt Phục: 3 mẫu trực quan, link nguồn & credit | **PASS** | Cả 3 ảnh `vf01-ref.jpg`, `vf02-ref.jpg`, `vf03-ref.jpg` tải đạt (`naturalWidth > 0`); toàn bộ link `pageUrl` hoạt động, 0 lỗi React key; credit `CC BY-SA 4.0` của VF02 hiển thị rõ ràng. |
| Camera trước (`capture="user"`) & Upload ảnh | **PASS** (code + DOM) | Xác nhận thuộc tính `capture="user"` trên input camera; kiểm thử tải ảnh lên hiển thị xem trước `4:5` bảo toàn khuôn mặt. |
| Consent & Xử lý lỗi giữ nguyên dữ liệu đầu vào | **PASS** | Nút tạo ảnh bị khóa khi chưa tick đồng ý, mở khi tick; khi API trả lỗi `503 API_NOT_CONFIGURED` (local chưa gắn key), hiển thị thông báo tiếng Việt có dấu rõ ràng và giữ nguyên mẫu cổ phục, ảnh preview và trạng thái đồng ý để thử lại ngay. |
| Xuất ảnh kỷ niệm Việt Phục (`1080×1350`) | **PASS** (fixture UI/Canvas) | Kiểm thử hàm `exportPortraitPNG` với ảnh tư liệu mẫu (intercept route thử nghiệm trong QA): xuất file `viet-phuc-vf02-cho-que-2026.png` đúng `1080×1350`, khung Xanh Chàm cân đối, không biến dạng ảnh, đủ tên cổ phục, niên đại & credit `CC BY-SA 4.0`. |
| Bảo mật & Validation API `/api/portrait` | **PASS** | Kiểm thử HTTP thực tế trên production server: `GET` → `405`; thiếu consent → `400 CONSENT_REQUIRED`; `VF99` → `400 INVALID_COSTUME`; thiếu file → `400 MISSING_PORTRAIT`; file 2.5MB → `400 FILE_TOO_LARGE`. |
| Toàn vẹn dữ liệu & logic bảo vệ (SHA-256) | **PASS** | 9/9 tệp bảo vệ (`fortunes.json`, `costumes.json`, `route.ts`, `gemini.ts`, `validation.ts`, `costumes.ts`, `vf01-03-ref.jpg`) khớp tuyệt đối SHA-256 baseline. |
| Console & Network errors | **PASS** | 0 lỗi 404, 0 lỗi React, 0 cảnh báo preload (chỉ có 1 response 503 chủ đích khi test nhánh thiếu `GEMINI_API_KEY`). |

---

## 2. Hạng mục CHƯA thể kiểm thử tại môi trường local (trung thực, không tuyên bố PASS giả)

1. **AI tạo ảnh thật end-to-end với Gemini API (`gemini-2.5-flash-image`)**:
   - **Lý do**: Môi trường local không có `.env.local` chứa `GEMINI_API_KEY` (tuân thủ nguyên tắc không lưu API key trong mã nguồn/Drive).
   - **Đã kiểm chứng thay thế**: Đã xác nhận `app/api/portrait/route.ts` và `lib/gemini.ts` giữ nguyên 100% SHA-256 từ bản baseline đã vượt qua live smoke test 3 mẫu (VF01/VF02/VF03) trong báo cáo Muse `QA-REPORT.md`; đã kiểm chứng nhánh lỗi `503` thật và kiểm chứng UI kết quả + xuất PNG kỷ niệm `1080×1350` bằng ảnh fixture tư liệu.
   - **Cần làm trước khi mở sự kiện**: Chủ sở hữu kiểm thử tạo ảnh thật cho 3 mẫu trên production Vercel (nơi đã cấu hình `GEMINI_API_KEY` & `GEMINI_IMAGE_MODEL`) sau khi xác nhận triển khai.
2. **Phần cứng camera trước và thao tác lưu ảnh PNG trên điện thoại thật (iOS Safari / Android Chrome)**:
   - **Lý do**: Kiểm thử thực hiện trên máy macOS với Google Chrome mô phỏng viewport di động, không có thiết bị di động vật lý kết nối lab.
   - **Cần làm trước khi mở sự kiện**: Test nhanh bằng 1 máy iPhone (Safari) và 1 máy Android (Chrome) trên URL production sau khi deploy.

---

## 3. Bằng chứng ảnh chụp màn hình Trước & Sau

- **Trước khi hoàn thiện (`docs/screenshots/before/`)**:
  - `01-home-360.png`, `02-boi-kieu-initial-360.png`, `03-boi-kieu-result-360.png`, `06-co-phuc-360.png`, `07-boi-kieu-1280.png`, `08-co-phuc-1280.png`
  - Ảnh PNG gốc: `04-export-fortune-before.png`, `05-export-couplet-before.png`
- **Sau khi hoàn thiện (`docs/screenshots/after/`)**:
  - `01-boi-kieu-select-360.png`, `02-boi-kieu-result-360.png`, `03-co-phuc-step2-360.png`, `04-co-phuc-ready-390.png`, `05-boi-kieu-result-1440.png`, `06-co-phuc-1440.png`, `07-co-phuc-result-preview-390.png`
  - 3 ảnh kỷ niệm PNG (`1080×1350`): `export-01-loc-kieu.png`, `export-02-cau-doi.png`, `export-03-viet-phuc-fixture.png`

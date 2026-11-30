# DESIGN-SYSTEM-FINAL.md — CHỢ QUÊ 2026

Phiên bản hoàn thiện sản phẩm cuối cùng — **Contemporary Vietnamese Heritage × Mobile App Design**.
Áp dụng chuẩn thiết kế từ **UI UX Pro Max Skill** (Design System Generator, UX Guidelines, Typography Guidelines, Next.js Guidelines & Pre-delivery Checklist), tinh gọn chuyên biệt cho Web App trải nghiệm tại sự kiện.

---

## 1. Kiến trúc giao diện (3 thành phần duy nhất)

1. **Header sự kiện nhỏ gọn (`SiteHeader`)**:
   - Dải nhấn họa tiết kỷ hà Việt Nam `4px` đổi sắc theo phân hệ (Đỏ Son cho Lộc Kiều, Xanh Chàm cho Việt Phục).
   - Ấn triện hình thoi SVG (`24×24`) + Wordmark `CHỢ QUÊ 2026` + nhãn phụ `TICES - Thang Long Heritage AI` (tự ẩn trên màn hình `≤ 440px` để tránh rớt dòng).
2. **Thanh chuyển 2 tab (`app-tabs`)**:
   - Điều khiển dạng segmented 2 cột đều nhau, chiều cao chạm tối thiểu `44px`, phân tách sắc độ rõ ràng với `aria-current="page"`.
   - Tab `Lộc Kiều` (`/boi-kieu`) dùng Đỏ Son; tab `Việt Phục` (`/co-phuc`) dùng Xanh Chàm.
3. **Khu vực trải nghiệm tính năng + Footer tối giản**:
   - Không có hero section, không có trang giới thiệu trung gian (`/` redirect thẳng `/boi-kieu`).
   - Áp dụng **Progressive Disclosure** (mở dần từng bước: Chọn → Thao tác/Nghi thức → Kết quả & Lưu ảnh).
   - Footer 1 dòng giữ nguyên câu lưu ý bắt buộc: `Lộc Kiều chỉ mang tính tham khảo, không phán quyết tương lai.`

---

## 2. Bảng màu & Độ tương phản (WCAG AA+)

| Token CSS | Mã màu | Vai trò | Tương phản trên nền |
|---|---|---|---|
| `--heritage-red` | `#A51D35` | Màu chủ đạo Lộc Kiều, nút chính, khung đại tự | 7.4:1 trên `#FFFFFF` (AAA) |
| `--heritage-red-dark` | `#7E1428` | Hover nút đỏ, tiêu đề quẻ | 10.2:1 trên `#FFFFFF` (AAA) |
| `--heritage-red-soft` | `#FBF1F2` | Nền khung thơ, liễn câu đối, thẻ lĩnh vực đang chọn | Nền nhạt ấm |
| `--heritage-red-border` | `#E3B8C0` | Viền nhấn nhẹ Lộc Kiều | — |
| `--heritage-blue` | `#173F89` | Màu chủ đạo Việt Phục, nút chính, trạng thái chọn cổ phục | 10.1:1 trên `#FFFFFF` (AAA) |
| `--heritage-blue-dark` | `#0F2C63` | Hover nút xanh, tiêu đề cổ phục | 13.6:1 trên `#FFFFFF` (AAA) |
| `--heritage-blue-soft` | `#EEF3FC` | Nền bước đang hoạt động, consent đã chọn | Nền nhạt xanh |
| `--heritage-blue-border` | `#B6C9EA` | Viền nhấn Việt Phục | — |
| `--ivory` | `#F8F5EE` | Nền giấy dó tổng thể | — |
| `--ivory-deep` | `#F0EADC` | Nền rãnh tab, thanh bước chưa kích hoạt | — |
| `--paper-warm` | `#FFFDF9` | Bề mặt thẻ nội dung chính | — |
| `--border` | `#E5DED0` | Viền mảnh mặc định | — |
| `--ink` | `#20232B` | Chữ nội dung chính | 14.5:1 trên `#F8F5EE` (AAA) |
| `--ink-secondary` | `#434752` | Chữ mô tả phụ | 8.6:1 trên `#FFFDF9` (AAA) |
| `--ink-muted` | `#5C5F6B` | Chú thích nguồn, credit bản quyền | 6.1:1 trên `#FFFDF9` (AA+) |
| `--error-bg` / `--error-text` | `#FDF2F2` / `#8C1D1D` | Cảnh báo lỗi rõ ràng | 7.5:1 (AAA) |
| `--success-bg` / `--success-text` | `#EEF7F1` / `#1B5C31` | Xác nhận lưu ảnh thành công | 7.2:1 (AAA) |

---

## 3. Hệ thống Typography (Tiếng Việt & Chữ Hán)

| Biến CSS | Họ chữ | Nguồn nạp | Ứng dụng |
|---|---|---|---|
| `--font-display` | `Noto Serif Display` (600, 700) | `next/font/google` (`vietnamese`) | Wordmark, tiêu đề quẻ Kiều, tên cổ phục, tiêu đề ảnh xuất |
| `--font-serif` | `Noto Serif` (400, 600, 700 + italic) | `next/font/google` (`vietnamese`) | Thơ lục bát Truyện Kiều, phiên âm Hán Việt |
| `--font-body` | `SVN-Gilroy` (`Medium` cho chữ thường 400–500, `SemiBold` cho chữ đậm 600–700) | `next/font/local` + `@font-face` (`public/fonts/`) | Toàn bộ giao diện, nút bấm, luận giải, lời khuyên |
| `--font-han` | `Noto Serif TC` (600, 700) | Google Fonts CSS2 | Chữ Hán Đại tự và 2 vế câu đối dọc (web + PNG export) |

> **Khắc phục lỗi gốc:** Bản baseline gọi `Noto+Serif+CJK+TC` (tên không tồn tại trên Google Fonts CSS2), khiến chữ Hán rơi về sans-serif hệ thống. Bản Final chuyển sang `Noto+Serif+TC` chuẩn và tự đồng bộ tên font đã nạp từ `next/font/google` vào Canvas 2D.

---

## 4. Layout, Spacing, Touch Targets & Accessibility

- **Mobile-first container**: tối đa `600px` trên mobile/phablet, mở rộng `680px` từ `768px` trở lên để giữ độ dài dòng đọc tối ưu trên desktop (`1024px`, `1440px`).
- **Spacing bội số 4px**: `4, 6, 8, 10, 12, 16, 20, 24, 28, 32px`. Bo góc nhất quán `8px` (`--radius-sm`) và `12px` (`--radius-md`).
- **Safe-area & Touch targets**:
  - `viewportFit: "cover"` kết hợp `env(safe-area-inset-*)` cho header, container và footer.
  - Mọi nút bấm, tab và thẻ lựa chọn đạt tối thiểu `44×44px` (nút chính `48–52px`, thẻ lĩnh vực `142×102px` ở `360px`).
  - `touch-action: manipulation` loại bỏ độ trễ chạm 300ms trên di động.
- **Accessibility**:
  - Skip-to-content link (`.skip-link`), nhãn ARIA đầy đủ, `aria-current="page"`, `aria-pressed`, `role="radiogroup"` / `role="radio"`.
  - Vòng lấy nét bàn phím `:focus-visible` rõ nét (`outline: 2px solid`, `outline-offset: 2px`) + `scroll-padding-top: var(--header-offset)` tránh header cố định che focus.
  - Biểu tượng hoàn toàn dùng vector Lucide (đồng nhất nét mảnh 1.85–2px, `aria-hidden="true"` khi đi kèm chữ; **không dùng emoji**).
  - Hỗ trợ đầy đủ `@media (prefers-reduced-motion: reduce)` và bỏ qua độ trễ nghi thức gieo quẻ ngay lập tức khi bật reduced motion.

---

## 5. Thiết kế 3 sản phẩm ảnh kỷ niệm xuất ra (`1080×1350`, PNG)

Cả ba sản phẩm đều dùng chung ngôn ngữ thị giác **CHỢ QUÊ 2026** trên nền giấy dó Ivory `#F8F5EE`, viền đôi tinh tế và 4 góc kỷ hà Việt Nam tiết chế:

1. **Ảnh Quẻ Lộc Kiều (`loc-kieu-<ID>.png`) — Đỏ Son**:
   - Nhận diện `CHỢ QUÊ 2026 · TICES - THANG LONG HERITAGE AI`, tùy chọn ghi tặng tên người dùng (`Dành tặng <Tên>`), thẻ lĩnh vực, tiêu đề quẻ, khung thơ lục bát trang trọng, khối Luận giải & Lời khuyên tự co giãn chống cắt chữ.
2. **Ảnh Chữ Tặng & Câu Đối (`cau-doi-<ID>.png`) — Đỏ Son**:
   - Ô vuông Đại tự viền đỏ son kèm ấn triện `LỘC`, chữ Hán thư pháp `Noto Serif TC` cỡ lớn, phiên âm Hán Việt & dịch nghĩa.
   - Hai liễn câu đối viết dọc cân đối (**Vế dưới bên TRÁI, Vế trên bên PHẢI** đúng truyền thống), kèm phiên âm Hán Việt, dịch nghĩa và nguồn câu đối rõ ràng.
3. **Ảnh Chân Dung Việt Phục (`viet-phuc-<id>-cho-que-2026.png`) — Xanh Chàm**:
   - Xuất trực tiếp qua `lib/portrait-export.ts`.
   - Khung ảnh tỷ lệ `4:5` chuẩn (`784×980`) giữ nguyên khuôn mặt và tỷ lệ ảnh gốc không biến dạng (`crop` neo vùng trên `20%` bảo vệ đầu/mấn), chú thích bảo tàng gồm tên cổ phục, niên đại, credit tư liệu bắt buộc (bao gồm `CC BY-SA 4.0` cho VF02) và dòng ghi chú ảnh minh họa AI.

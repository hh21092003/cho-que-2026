# CHỢ QUÊ 2026 - Design System (M1, v1.0 - 30/11/2026)

Nguồn: Master Plan v1.0. Wordmark "CHỢ QUÊ 2026" là TẠM - logo chính thức chưa có.

## 1. Tokens (app/globals.css)

| Token | Giá trị | Dùng cho |
|---|---|---|
| Heritage Red `--heritage-red` | #A51D35 | Lộc Kiều, nhấn chính đỏ |
| Heritage Red Dark | #7E1428 | Hover nút đỏ |
| Heritage Red Soft | #FBEEEE | Nền chip đỏ khi chọn |
| Heritage Blue `--heritage-blue` | #173F89 | Việt Phục, nhấn chính xanh |
| Heritage Blue Dark | #0F2C63 | Hover nút xanh |
| Heritage Blue Soft | #EAF0FA | Nền chip xanh khi chọn |
| Ivory `--ivory` | #F8F5EE | Nền trang |
| Border `--border` | #E8E2D7 | Viền card, chip |
| Ink `--ink` | #20232B | Chữ chính |
| Ink Muted | #5C5F6B | Chữ phụ |
| White `--white` | #FFFFFF | Nền card, chữ trên nền đỏ/xanh |

## 2. Typography

- Display/tiêu đề: Noto Serif Display (fallback Noto Serif, Georgia, serif). Class `.font-display`.
- Body: Be Vietnam Pro (fallback Noto Serif, Georgia, serif).
- Chữ Hán: Noto Serif CJK TC. Class `.han`.
- Font nạp qua Google Fonts `<link>` trong app/layout.tsx, có fallback serif nếu mất mạng.
- Base 16px, line-height 1.6. H1 trang chủ 36px, H1 module 28-32px (mặc định trình duyệt + class module-hero).

## 3. Layout

- Mobile-first, container tối đa 720px, padding ngang 16px.
- Shared header/footer: components/shared/SiteChrome.tsx (`SiteHeader`, `SiteFooter`), dùng trong app/layout.tsx cho mọi route.
- Header: dải họa tiết đỏ trên cùng, wordmark tạm, nav 2 chip Lộc Kiều / Việt Phục.
- Footer: tên dự án, dòng mô tả, lưu ý Lộc Kiều chỉ mang tính tham khảo, dải họa tiết xanh dưới cùng.
- Họa tiết: `.pattern-band` - sọc chéo CSS đơn giản lấy cảm hứng Việt Nam, KHÔNG dùng họa tiết cổ phong Trung Quốc.

## 4. Components (class trong globals.css)

- `.btn` + `.btn--red` / `.btn--blue` / `.btn--outline` / `.btn--block`: cao tối thiểu 48px (dễ bấm trên mobile), bo 12px.
- `.card` + `.card--red` / `.card--blue`: nền trắng, viền Border, bo 12px, padding 16px, viền trên 4px màu module.
- `.chip` + `.chip--red` / `.chip--blue`: lựa chọn dạng pill, `aria-pressed` khi chọn.
- `.module-hero` + `.module-hero--red` / `.module-hero--blue`: tiêu đề module.
- `.han`, `.muted`, `.small`, `.center`: tiện ích chữ.
- Icon: lucide-react (`Sparkles`, `Shirt`, `ArrowRight`...). Không dùng emoji làm icon UI.

## 5. Quy tắc

- Bo góc 8-12px (radius-sm 8px, radius-md 12px). Spacing bội 4px (4, 8, 12, 16, 24, 32, 48).
- Lộc Kiều dùng đỏ, Việt Phục dùng xanh, phần chung dùng Ivory/trắng.
- Xưng "bạn" trong mọi copy hướng người dùng.
- Không thêm dependency lạ, không đổi token khi chưa được duyệt.
- File M1 sở hữu: app/layout.tsx, app/globals.css, app/page.tsx, components/shared/*, public/branding/*, public/patterns/*, docs/DESIGN-SYSTEM.md.

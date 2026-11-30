# CHỢ QUÊ 2026 — TICES - Thang Long Heritage AI

Web App di động (mobile-first, không đăng nhập) phục vụ trải nghiệm trực tiếp tại sự kiện **CHỢ QUÊ 2026**, gồm đúng hai tính năng tổ chức theo hai tab:

- **Lộc Kiều** (`/boi-kieu`): Chọn 1 trong 6 lĩnh vực → Gieo quẻ từ bộ 24 quẻ Truyện Kiều đã kiểm định → Nhận luận giải, lời khuyên, chữ tặng đại tự và câu đối Hán Việt → Lưu 2 ảnh kỷ niệm PNG (`1080×1350`).
- **Việt Phục** (`/co-phuc`): Chọn 1 trong 3 mẫu cổ phục Việt Nam (Áo Tấc, Áo Nhật Bình, Áo Ngũ Thân Tay Chẽn) → Chụp camera trước hoặc tải ảnh chân dung → Xác nhận đồng ý xử lý AI → Nhận chân dung cổ phục và lưu ảnh kỷ niệm PNG (`1080×1350`).
- Route mặc định `/` chuyển thẳng tới `/boi-kieu`.

## Chạy local

```bash
npm install
npm run dev
```

Mở `http://localhost:3000` (tự chuyển sang `/boi-kieu`).

## Kiểm tra & Build Production

```bash
npx tsc --noEmit
npm run build
npm run start
```

## Cấu trúc mã nguồn

- `app/`
  - `layout.tsx` — Shell ứng dụng, nạp font `SVN-Gilroy` (`next/font/local` từ `public/fonts/SVN-Gilroy-Medium.otf` & `SVN-Gilroy-SemiBold.otf`), `Noto Serif`, `Noto Serif Display` và `Noto Serif TC`.
  - `icon.svg` — Biểu tượng nhận diện CHỢ QUÊ 2026.
  - `globals.css` — Hệ thống Design Tokens & CSS Contemporary Vietnamese Heritage.
  - `page.tsx` — Chuyển hướng mặc định `/` → `/boi-kieu`.
  - `boi-kieu/page.tsx` — Luồng trải nghiệm Lộc Kiều (progressive disclosure).
  - `co-phuc/page.tsx` — Luồng trải nghiệm Việt Phục (progressive disclosure).
  - `api/portrait/route.ts` — API `POST /api/portrait` (giữ nguyên contract, validation, consent server-side, rate limit, bảo mật).
- `components/`
  - `shared/SiteChrome.tsx` — Header sự kiện gọn nhẹ + thanh chuyển 2 tab + footer tối giản.
  - `kieu/` — `CategoryPicker.tsx`, `FortuneCard.tsx`, `CoupletCard.tsx`.
  - `portrait/` — `CostumePicker.tsx`, `PortraitCapture.tsx`, `PortraitResult.tsx`.
- `data/`
  - `fortunes.json` — 24 quẻ Kiều kiểm định v1.1 (giữ nguyên SHA-256).
  - `costumes.json` — 3 mẫu cổ phục kiểm định v1.1 (giữ nguyên SHA-256).
- `lib/`
  - `validation.ts`, `costumes.ts`, `gemini.ts` — Logic kiểm định & AI engine (giữ nguyên SHA-256).
  - `image-export.ts` — Xuất 2 ảnh kỷ niệm Lộc Kiều (`loc-kieu-ID.png`, `cau-doi-ID.png`, `1080×1350`).
  - `portrait-export.ts` — Xuất ảnh kỷ niệm chân dung Việt Phục (`viet-phuc-ID-cho-que-2026.png`, `1080×1350`).
- `public/costumes/` — Ảnh tư liệu kiểm định bản quyền (`vf01-ref.jpg`, `vf02-ref.jpg`, `vf03-ref.jpg`).
- Hồ sơ bàn giao:
  - `DESIGN-SYSTEM-FINAL.md`
  - `CHANGELOG-ANTIGRAVITY.md`
  - `QA-REPORT-FINAL.md`
  - `docs/screenshots/before/` và `docs/screenshots/after/`

## Biến môi trường

Sao chép `.env.example` sang `.env.local` (không commit `.env.local`, không đưa API key thật vào mã nguồn hay Google Drive):

```bash
GEMINI_API_KEY=<khóa API do ban tổ chức cấp>
GEMINI_IMAGE_MODEL=gemini-2.5-flash-image
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

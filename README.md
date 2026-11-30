# CHỢ QUÊ 2026 - Thăng Long Heritage AI

Website mobile-first, không đăng nhập, hai trải nghiệm: Lộc Kiều (`/boi-kieu`) và Việt Phục (`/co-phuc`).

## Chạy local

```bash
npm install
npm run dev
```

Mở http://localhost:3000

## Build

```bash
npm run build
npm run start
```

## Cấu trúc

- `app/` - App Router: layout + header/footer chung, trang chủ, `/boi-kieu`, `/co-phuc`
- `components/shared/` - SiteHeader, SiteFooter (M1)
- `components/` - `kieu/`, `portrait/` (M2/M3)
- `data/` - `fortunes.json`, `costumes.json` (Gemini bàn giao, đã kiểm định)
- `lib/` - `gemini.ts`, `image-export.ts`, `validation.ts`
- `public/branding/`, `public/patterns/`, `public/costumes/`
- `docs/DESIGN-SYSTEM.md` - design system M1

## Biến môi trường

Xem `.env.example`. Không commit `.env.local`, không đưa API key thật vào repo hay Drive.

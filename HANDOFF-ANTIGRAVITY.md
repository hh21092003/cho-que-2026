# HANDOFF-ANTIGRAVITY.md - CHỢ QUÊ 2026 (Baseline bàn giao Antigravity)

Ngày bàn giao: 30/11/2026 (ICT). Trạng thái: **SOURCE LOCKED sau bàn giao** -
không chỉnh sửa giao diện song song với Antigravity. Mọi thay đổi tiếp theo đi
qua owner/ChatGPT.

## 1. Baseline chính xác

- Code baseline: commit `9e6d90f` - `Release v1.1: Gemini data v1.1 + VF02
  credit + footer disclaimer` (repo local duy nhất
  `~/workspace/cho-que-2026/cho-que-app/`, không remote).
- Commit đóng gói docs bàn giao này: chỉ thêm `DESIGN-SYSTEM.md` (bản copy
  của `docs/DESIGN-SYSTEM.md`), `QA-REPORT.md`, `HANDOFF-ANTIGRAVITY.md`;
  không đổi một dòng code nào. Hash commit đóng gói xem trong
  `MUSE-STATUS.md` (Drive 04) và bản ghi upload Drive 05.
- Dữ liệu Gemini v1.1 (canonical, copy nguyên vẹn, không sửa nội dung):
  - `data/fortunes.json` sha256
    `375b15c49e77dfb5a64eaba41f7473ef3820926509b2255de98e70ba1266ca74`
    (24 quẻ, 4 quẻ/nhóm x 6 nhóm, tất cả `reviewed=true`).
  - `data/costumes.json` sha256
    `9b9c81dfce449a703f0c2ef2d3329a5597649f03695650e46251330ee0e33cc1`
    (VF01 Áo Tấc, VF02 Áo Nhật Bình, VF03 Ngũ thân tay chẽn).
- ZIP bàn giao: `CHO-QUE-2026-BASELINE.zip` (git archive từ commit đóng gói,
  không node_modules/.next/.git/secret/ảnh chân dung).
- Production hiện tại: https://cho-que-2026-app.vercel.app (bản build TRƯỚC
  dữ liệu Gemini lúc bàn giao; đang chờ owner redeploy ZIP v3 - xem mục 8).
  Baseline này KHÔNG phải FULL RELEASE cho tới khi production gate PASS.

## 2. Kiến trúc và cấu trúc source code

Next.js 14.2.35, React 18, TypeScript, App Router. Mobile-first, không đăng
nhập, hai route trực tiếp `/boi-kieu` và `/co-phuc`. Node 24.22.1 lúc build.

```
app/
  layout.tsx          layout chung + header/footer (SiteChrome), nạp font Google Fonts
  globals.css         toàn bộ token + class design system (M1)
  page.tsx            trang chủ
  boi-kieu/page.tsx   Lộc Kiều: chọn nhóm, bốc quẻ, luận giải, tải 2 PNG
  co-phuc/page.tsx    Việt Phục: chọn mẫu, chụp/upload, consent, tạo ảnh AI
  api/portrait/route.ts  POST /api/portrait (multipart) - xem mục 5, KHÔNG ĐƯỢC ĐỔI
components/
  shared/SiteChrome.tsx   SiteHeader + SiteFooter (dùng mọi route)
  kieu/                   CategoryPicker, FortuneCard, CoupletCard
  portrait/               CostumePicker, PortraitCapture, PortraitResult
  camera/CameraCapture.tsx  DEAD CODE (camera sau, không file nào import) - xem mục 7
lib/
  gemini.ts           AI Engine (@google/genai) - KHÔNG ĐƯỢC ĐỔI
  image-export.ts     vẽ 2 PNG 1080x1350 (node-canvas) - KHÔNG ĐƯỢC ĐỔI
  validation.ts       validate fortune theo contract - KHÔNG ĐƯỢC ĐỔI
  costumes.ts         types + load costumes + build prompt - KHÔNG ĐỔI logic nạp dữ liệu
  camera.ts           helper camera
data/
  fortunes.json       24 quẻ v1.1 - KHÔNG ĐƯỢC ĐỔI
  costumes.json       3 cổ phục v1.1 - KHÔNG ĐƯỢC ĐỔI
  fortunes.README.md  ghi chú nội bộ (đã cũ: còn ghi mục tiêu 30 quẻ, canonical là 24)
public/
  costumes/           vf01-ref.jpg (64.926 B), vf02-ref.jpg (36.923 B), vf03-ref.jpg (30.455 B)
  branding/, patterns/  wordmark tạm, họa tiết CSS
docs/DESIGN-SYSTEM.md  design system M1 (bản root DESIGN-SYSTEM.md là copy y hệt)
```

Luồng dữ liệu:
- Lộc Kiều hoàn toàn client-side, không gọi API ngoài: `data/fortunes.json`
  -> `lib/validation.ts` (chỉ quẻ `reviewed=true` mới hiển thị) ->
  `pickRandomFortune` -> UI -> `lib/image-export.ts` vẽ 2 PNG tải về máy user.
- Việt Phục: user chụp/upload chân dung + chọn mẫu + tick consent -> POST
  multipart `/api/portrait` (portrait File, costumeId, consent) -> route
  validate (consent, costumeId, loại file, magic bytes, 2MB) -> rate limit ->
  `lib/gemini.ts` gọi Gemini `gemini-2.5-flash-image` kèm prompt + ảnh tham
  chiếu thật từ `public/costumes/` -> nén output -> trả data URL base64
  (mục tiêu <= 4.000.000 ký tự). Ảnh chân dung KHÔNG lưu server, KHÔNG log.

## 3. Chức năng đã kiểm thử thành công (kèm bằng chứng)

- Build/typecheck: `npx tsc --noEmit` exit 0; `npm run build` sạch 7/7 trang
  (Next.js 14.2.35). Server local: GET / , /boi-kieu, /co-phuc đều 200.
- Lộc Kiều: validation 24/24 valid; bốc quẻ mỗi nhóm 30 lần, cả 6 nhóm đúng,
  đủ 4 quẻ/nhóm; export 2 PNG quẻ thật (EDU-01, WEA-03, EDU-02, FUT-03) đều
  1080x1350, overflow=false, đọc bằng mắt: dấu tiếng Việt đúng, chữ Hán đúng,
  câu đối vế trên phải / vế dưới trái.
- Việt Phục live test thật qua route (chân dung TEST, không ảnh người thật):
  VF01 8,4s, VF02 8,6s, VF03 8,8s, đều HTTP 200, ảnh ra PNG 896x1152, data URL
  3.316.118 / 3.088.566 / 2.920.430 ký tự (< 4,5MB), xem bằng mắt đúng cổ phục,
  không chữ/logo/watermark.
- API validation: thiếu consent 400 CONSENT_REQUIRED, VF99 400 INVALID_COSTUME,
  thiếu file 400 MISSING_PORTRAIT, file 3MB 400 FILE_TOO_LARGE, GET 405.
- Visual QA: token màu khớp Master Plan, phân biệt đỏ/xanh 2 module,
  typography 4 họ font (code), bo góc 8/12px, bố cục chữ Hán web + PNG.
- Mobile QA (code + curl, không thiết bị thật): consent, upload, PNG, viewport,
  touch target 48px PASS.
- Chi tiết đầy đủ: xem `QA-REPORT.md` trong gói này.

## 4. Antigravity ĐƯỢC phép chỉnh sửa (UX/UI)

- `app/globals.css`: token, class `.btn/.card/.chip/.module-hero`, spacing,
  typography scale. Giữ nguyên giá trị token màu (#A51D35, #173F89, #F8F5EE,
  #E8E2D7, #20232B, #FFFFFF), giữ Lộc Kiều đỏ / Việt Phục xanh, spacing bội
  4px, bo góc 8-12px, nút tối thiểu 48px.
- `app/layout.tsx`, `app/page.tsx`, `components/shared/SiteChrome.tsx`:
  header/footer, layout, nav. Giữ wordmark tạm "CHỢ QUÊ 2026" (logo chính
  thức chưa có), giữ dải họa tiết, giữ dòng footer
  `Lộc Kiều chỉ mang tính tham khảo, không phán quyết tương lai.` (lệnh owner,
  không được xóa hay sửa ý).
- `components/kieu/*`, `components/portrait/*`: bố cục, thứ tự hiển thị, copy
  hiển thị (xưng "bạn"). Giữ bố cục câu đối vế trên phải / vế dưới trái, giữ
  đầy đủ Hán + Hán Việt + dịch nghĩa, giữ hiển thị credit/license ảnh tham
  chiếu (đặc biệt VF02 CC BY-SA 4.0) và disclaimer từng mẫu.
- `app/boi-kieu/page.tsx`, `app/co-phuc/page.tsx`: luồng UI, copy, trạng thái
  loading/error hiển thị. KHÔNG đổi logic gọi API, validation, consent.
- `public/branding/`, `public/patterns/`: tài nguyên thương hiệu/họa tiết.
  Không dùng họa tiết cổ phong Trung Quốc; họa tiết Việt Nam.
- `README.md`, `docs/DESIGN-SYSTEM.md`: cập nhật tài liệu theo thay đổi UI
  của mình.

## 5. KHÔNG được thay đổi (logic, API, dữ liệu)

- `data/fortunes.json`, `data/costumes.json`: nội dung di sản đã kiểm định
  (Gemini v1.1). Không tự viết lại thơ/câu đối, không đổi `reviewed`, không
  thêm/bớt quẻ/mẫu. Mọi sửa dữ liệu chỉ Gemini làm theo quy trình kiểm định.
- `lib/gemini.ts`: AI Engine (SDK @google/genai, model, abortSignal, timeout
  25s/55s, retry tối đa 1 lần chỉ 429/5xx, nén output, xử lý lỗi). Không đổi
  model, prompt, tham số gọi API.
- `app/api/portrait/route.ts`: contract API, validation (consent, costumeId,
  magic bytes, 2MB), rate limit 10 req/10 phút/IP, map lỗi chung chung, nạp
  ảnh tham chiếu. Không nới giới hạn, không bỏ consent, không log ảnh/secret.
- `lib/image-export.ts`: logic vẽ 2 PNG 1080x1350, font, chống overflow,
  chặn `reviewed=false`. Không đổi kích thước ảnh hay bố cục câu đối trong PNG.
- `lib/validation.ts`, `lib/costumes.ts` (phần nạp dữ liệu/build prompt):
  không đổi rule validation hay nội dung prompt.
- `public/costumes/vf01-03-ref.jpg`: ảnh tham chiếu thật đã kiểm định license.
  Không thay ảnh, không thêm ảnh Nam Phương (đã loại khỏi v1.1 vì lý do bản
  quyền EXIF Roger Viollet/Getty, thiếu PD-US).
- `.env.example`: chỉ placeholder, không bao giờ đưa key thật vào repo.
- Không thêm dependency lạ, không đổi tên route `/boi-kieu`, `/co-phuc`.

## 6. Chạy local, build, deploy

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # kiểm tra tsc + build sạch trước mọi bàn giao
npm run start
```

Biến môi trường (copy `.env.example` sang `.env.local`, KHÔNG commit):

```
GEMINI_API_KEY=<key owner cấp, không ghi vào repo/Drive/chat>
GEMINI_IMAGE_MODEL=gemini-2.5-flash-image
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Deploy production (project đã có): Vercel dashboard, team TICES, project
`cho-que-2026-app` - kéo-thả thư mục source (đã `npm run build` sạch) vào
trang New Project, đặt tên `cho-que-2026-app`, Deploy. Env vars thêm trong
Project Settings > Environment Variables, scope Production, rồi redeploy mới
có hiệu lực. Lưu ý: Vercel MCP hiện 403 scope tices, không deploy bằng tool
được; không tạo project mới, deploy đè lên project hiện có.
Production: https://cho-que-2026-app.vercel.app

## 7. Vấn đề UX/UI còn tồn tại (Antigravity ưu tiên xử lý)

1. Header có rủi ro tràn ở 360px (ước tính ~379px nội dung so với 328px khả
   dụng, flex không flex-wrap) - CHƯA xác nhận trên trình duyệt thật, cần
   kiểm tra render thật rồi mới sửa.
2. P1 mỹ thuật: URL nguồn dài trong ảnh PNG export bị ngắt dòng giữa chuỗi mã
   hóa UTF-8 (đủ ký tự, chỉ khó đọc/chép). Gợi ý: chỉ ngắt tại `/` hoặc `-`,
   hoặc hiển thị URL rút gọn. Không sửa trong bản baseline này theo lệnh M03.
3. `components/camera/CameraCapture.tsx` là dead code (camera sau, getUserMedia)
   - owner đã chốt GIỮ CAMERA TRƯỚC (`capture="user"` trong PortraitCapture).
   Antigravity quyết định giữ/xóa dead code, không tự nối camera sau vào
   khi chưa có lệnh owner.
4. `app/co-phuc/page.tsx` có text cứng tiếng Việt không dấu (từ M3) - nên
   chuẩn hóa có dấu cho nhất quán.
5. Tải font Google Fonts live chưa xác nhận được (curl từ VM bị 400 bot-check).
   Cần kiểm tra trên trình duyệt thật; nếu font CJK không tải được thì chữ Hán
   phụ thuộc font hệ thống của thiết bị.
6. Khối chi tiết khi chọn mẫu cổ phục (nguồn, ảnh tham chiếu, credit,
   disclaimer) mới kiểm chứng bằng đọc code, chưa test runtime trên trình
   duyệt thật.
7. Chưa test thiết bị thật iOS/Android (không có máy): camera, tải PNG, font
   trên mobile thật đều chưa kiểm chứng. Cần owner test bằng điện thoại thật
   trước khi chốt.

## 8. Trạng thái bàn giao và việc còn lại (không thuộc Antigravity)

- Production gate M03 đang CHỜ owner redeploy ZIP v3 lên project hiện có, sau
  đó kiểm thử production (3 route 200, bốc quẻ + 2 PNG, tạo ảnh thật 3 mẫu,
  hết lỗi API_NOT_CONFIGURED) và tạo 2 QR. Baseline này KHÔNG tuyên bố
  FULL RELEASE.
- Sau khi Antigravity hoàn thiện UX/UI: build lại, test lại toàn bộ mục 3,
  bàn giao lại cho owner/ChatGPT duyệt trước khi deploy đè production.

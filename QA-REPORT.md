# QA-REPORT.md - CHỢ QUÊ 2026 (hợp nhất, 30/11/2026)

Baseline: commit `9e6d90f` (`Release v1.1: Gemini data v1.1 + VF02 credit + footer disclaimer`).
Dữ liệu: Gemini v1.1 canonical - fortunes sha256
`375b15c49e77dfb5a64eaba41f7473ef3820926509b2255de98e70ba1266ca74`,
costumes sha256
`9b9c81dfce449a703f0c2ef2d3329a5597649f03695650e46251330ee0e33cc1`.
Trạng thái tổng: **PARTIAL - chưa phải FULL RELEASE**. Local build và kiểm chứng
độc lập đạt; production gate (redeploy + kiểm thử production + QR) đang chờ
owner redeploy ZIP v3.

Báo cáo gốc chi tiết: `~/workspace/cho-que-2026/work/` (M02-M1, M02-M2, M02-M3,
M02-M4, M02-M5-DEPLOY2, M03-RELEASE).

## 1. Lộc Kiều - PASS (kiểm chứng độc lập M02-M2, commit 6a18abe; M03 re-test v1.1)

- `data/fortunes.json` sha256 giống hệt bản gốc Gemini; sau M03 khớp tuyệt đối
  v1.1. 24 quẻ, 4 quẻ/nhóm x 6 nhóm (EDU, LOV, CAR, WEA, PEA, FUT), tất cả
  `reviewed=true`. Validation bằng đúng `lib/validation.ts` của repo: 24/24
  valid, 0 rejected. Quẻ `reviewed=false` bị chặn export
  (`FortuneNotReviewedError`).
- Bốc quẻ `pickRandomFortune` thật: mỗi nhóm 30 lần, cả 6 nhóm đều trả quẻ đúng
  nhóm, `reviewed=true`, đủ 4 quẻ mỗi nhóm xuất hiện. Pool rỗng trả `null`.
- Export 2 PNG với quẻ thật (EDU-01, WEA-03 có URL nguồn dài nhất 164 ký tự;
  sau M03: EDU-02, FUT-03): tất cả 1080x1350 (đo bằng PIL), overflow=false,
  warnings=[]. Đọc bằng mắt: dấu tiếng Việt đúng, chữ Hán đúng, câu đối vế trên
  ở phải / vế dưới ở trái, Hán Việt và dịch nghĩa khớp JSON, không cắt chữ,
  không ô vuông.
- `npx tsc --noEmit` exit 0. `npm run build` sạch, 7/7 trang (Next.js 14.2.35).
  Server local: GET /boi-kieu 200, chuỗi "Chưa có quẻ" xuất hiện 0 lần.

## 2. Việt Phục - PASS (kiểm chứng độc lập M02-M3; live test 3 mẫu)

- `data/costumes.json` sha256 giống hệt bản gốc Gemini; sau M03 khớp tuyệt đối
  v1.1. Đủ VF01 Áo Tấc, VF02 Áo Nhật Bình, VF03 Ngũ thân tay chẽn, cả 3
  `reviewed=true`, schema giàu còn nguyên.
- Ảnh tham chiếu `public/costumes/vf01-ref.jpg` (64.926 B),
  `vf02-ref.jpg` (36.923 B), `vf03-ref.jpg` (30.455 B): SHA256 khớp tuyệt đối
  Wikimedia Commons. VF01 PD, VF02 CC BY-SA 4.0 (credit hiển thị theo
  `attributionText` v1.1), VF03 PD. Ảnh Nam Phương đã loại khỏi dữ liệu v1.1
  (chỉ còn trong `excludedReferenceImages` kèm lý do); grep toàn repo: HTML
  /co-phuc local 0 lần xuất hiện.
- Engine `lib/gemini.ts` + `app/api/portrait/route.ts` (đọc code trực tiếp,
  đối chiếu SDK types): `abortSignal` truyền thật vào config generateContent;
  retry chỉ 429/5xx, tối đa 1 lần, không retry timeout/abort/không-trả-ảnh;
  timeout attempt 25s, tổng 55s, route maxDuration 60s; giới hạn ảnh vào 2MB
  cả client lẫn server; nén output mục tiêu base64 <= 4.000.000 ký tự; lỗi trả
  UI chỉ code + thông điệp chung, không lộ lỗi upstream; log server 0 kết quả
  chứa ảnh/secret. Rate limit server: tối đa 10 request / 10 phút / IP,
  trả 429 `RATE_LIMITED`.
- Live smoke test qua route `/api/portrait` thật (chân dung TEST tổng hợp,
  không ảnh người thật; key lấy qua Secure Vault, đã xóa sau test):
  VF01 8,4s, VF02 8,6s, VF03 8,8s, đều HTTP 200, ảnh ra PNG 896x1152, data URL
  3.316.118 / 3.088.566 / 2.920.430 ký tự (đều dưới 4,5MB). Xem bằng mắt: đúng
  cổ phục từng mẫu, không chữ/logo/watermark.
- API validation local: thiếu consent 400 CONSENT_REQUIRED, VF99 400
  INVALID_COSTUME, thiếu file 400 MISSING_PORTRAIT, file 3MB 400
  FILE_TOO_LARGE (mức 2MB), GET /api/portrait 405.

## 3. Visual QA - PASS có lưu ý (M02-M1, commit 4d2a24d + production pre-data)

- Token màu khớp từng ký tự Master Plan: #A51D35, #173F89, #F8F5EE, #E8E2D7,
  #20232B, #FFFFFF. Lộc Kiều đỏ, Việt Phục xanh trên cả 3 route production.
  Typography đúng 4 họ font, có fallback. Bo góc 8/12px đúng.
- Bố cục chữ Hán web (CoupletCard) và PNG export: vế dưới trái / vế trên phải,
  đủ Hán/Hán Việt/dịch nghĩa/nguồn; xem bằng mắt không ô vuông, không chồng
  chữ, không cắt chữ, kể cả ảnh stress (luận 60 từ, khuyên 80 từ).
- Lỗi đã sửa trong M6: `.chip` gap/padding 6px vi phạm spacing bội 4px -> sửa
  thành 8px, min-height 44px.
- BLOCKED: tải font Google Fonts live không xác nhận được (curl từ VM bị
  HTTP 400 trang bot-check). Có fallback serif nên trường hợp xấu nhất chữ
  Latin hiển thị bằng serif hệ thống, không vỡ layout; chữ Hán phụ thuộc font
  CJK của thiết bị nếu Noto Serif CJK TC không tải được.

## 4. Mobile QA - PASS 6, FAIL đã sửa, NOT-TESTED 6 (M02-M4)

- PASS: camera (code getUserMedia), consent (UI + server), upload (image/*,
  magic bytes, kiểm tra loại file), xuất PNG, viewport/layout, touch target
  nút chính 48px.
- FAIL đã sửa trong M6/M03: giới hạn ảnh vào 10MB -> 2MB + nén; `.sr-only`
  chưa định nghĩa -> đã định nghĩa; chip 34px -> 44px; production pre-data ->
  chờ redeploy. CameraCapture (camera sau) là dead code, không file nào import;
  owner chốt GIỮ CAMERA TRƯỚC (13:12), /co-phuc dùng PortraitCapture
  `capture="user"`.
- NOT-TESTED (ghi rõ, không bịa): Safari iOS thật; Chrome Android thật; render
  360px trên trình duyệt thật (Chromium trong VM không chạy headless được,
  không có Playwright/Puppeteer); tải PNG xuống máy thật; luồng camera live
  (VM không có camera); font Hán/Việt trên mobile thật.

## 5. M03 release patch v1.1 - PASS

- Diff v1.0 -> v1.1 chỉ 3 chỗ fortunes: EDU-02 couplet (vế dưới thành
  `登科盛世耀文風`), FUT-03 couplet (vế dưới thành `梨花白映萬家新`), FUT-02
  sửa 2 ký tự hỏng U+FFFD thành `Hình ảnh`. Costumes: VF02 còn 1 ảnh
  CC BY-SA 4.0, ảnh Nam Phương loại; VF01/VF03 chỉ thêm metadata.
- Footer theo lệnh owner (13:25): bỏ câu `Nội dung di sản đã được kiểm định`,
  chỉ còn `Lộc Kiều chỉ mang tính tham khảo, không phán quyết tương lai.`
  (footer chung trong layout, áp mọi trang; cụm cũ còn 0 lần trong code).
- Engine KHÔNG sửa: đã diff với `gemini_v1.1.ts`, mọi P0 đều đã đủ.
- Test lại sau vá: tsc 0, build 7/7, validation 24/24, bốc 6 nhóm x 30 lần,
  export EDU-02 + FUT-03 (4 PNG, 1080x1350, overflow=false), server local
  3 route 200, footer mới 1 lần / footer cũ 0 lần.

## 6. Deploy / production - PENDING (chưa FULL RELEASE)

- ZIP v3 (`cho-que-2026-app-v3.zip`, 211.684 bytes, 54 files, sha256
  `d07aad1c57bc3e28562f979d974622b9bd815cef949f10b28590095c62a862e6`) đã lên
  Drive 05 FINAL RELEASE (file ID `1XR1IQWo21lwdojWvQq1G3YwvgmnjMQ3y`,
  kiểm chứng bằng list thư mục 13:28:24 ICT).
- Production https://cho-que-2026-app.vercel.app: live nhưng vẫn là bản build
  TRƯỚC dữ liệu Gemini (kiểm tra lần cuối 13:16: /boi-kieu còn "Chưa có quẻ").
  Owner đã thêm GEMINI_API_KEY + GEMINI_IMAGE_MODEL trên dashboard Vercel.
  Vercel MCP vẫn 403 scope tices, không deploy trực tiếp được; đường đi là
  kéo-thả redeploy.
- QR: CHƯA TẠO. Chỉ tạo sau redeploy + kiểm chứng lại trên URL live
  (Lộc Kiều bốc được quẻ thật, Việt Phục đủ 3 mẫu, API hết 503
  API_NOT_CONFIGURED). Cả 2 module đều đã đủ điều kiện sau bước đó
  (M02-M2 và M02-M3 đều PASS).

## 7. Chưa kiểm chứng được / giới hạn (trung thực)

- Thiết bị thật iOS/Android: không có máy, không có device lab.
- Tải font Google Fonts live trên trình duyệt thật.
- Render header ở 360px trên trình duyệt thật (chỉ là ước tính rủi ro tràn:
  ~379px nội dung so với 328px khả dụng, flex không flex-wrap - chưa kết luận
  PASS/FAIL).
- Nhánh nén output khi base64 vượt 4.000.000 ký tự và hành vi retry khi gặp
  429/5xx thật: chỉ đọc code, live test chưa gặp trường hợp này.
- Khối chi tiết khi chọn mẫu cổ phục (nguồn, ảnh tham chiếu, credit, disclaimer)
  chỉ kiểm chứng bằng đọc code, chưa test runtime trên trình duyệt (không có
  browser trong VM).
- Không có bộ đếm quota cứng theo ngày/tháng hay giới hạn chi tiêu bằng tiền
  trong code. Chi phí API chỉ kiểm soát gián tiếp: ảnh vào tối đa 2MB, tối đa
  1 retry chỉ khi lỗi tạm thời, tổng thời gian tối đa 55s/request, rate limit
  10 req/10 phút/IP. Muốn giới hạn cứng thì cần thêm bộ đếm phía server hoặc
  giới hạn ở Google Cloud Console.

## 8. Vấn đề đã biết (không blocker)

- P1 mỹ thuật: URL nguồn dài trong ảnh PNG bị ngắt dòng giữa chuỗi mã hóa
  UTF-8 (toàn bộ ký tự vẫn có mặt, chỉ khó đọc/chép). Không sửa theo lệnh M03,
  để sửa sau sự kiện nếu cần.
- `components/camera/CameraCapture.tsx` là dead code (camera sau, chưa nối vào);
  giữ camera trước theo quyết định owner.
- `app/co-phuc/page.tsx` có text cứng tiếng Việt không dấu (từ M3).
- `data/fortunes.README.md` còn ghi mục tiêu cũ 30 quẻ (từ trước khi chốt 24
  quẻ); canonical là 24 quẻ theo quyết định ChatGPT, file này chỉ là ghi chú
  nội bộ, không ảnh hưởng dữ liệu.

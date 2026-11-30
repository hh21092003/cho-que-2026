# CHANGELOG-ANTIGRAVITY.md — CHỢ QUÊ 2026

Ghi nhận toàn bộ thay đổi hoàn thiện sản phẩm cuối cùng từ bản baseline (`CHO-QUE-2026-BASELINE`, commit `9e6d90f`) lên bản hoàn thiện (`CHO-QUE-2026-FINAL`).

## 1. Kiến trúc & Điều hướng ứng dụng

- **Loại bỏ trang chủ landing trung gian (`app/page.tsx`)**: chuyển route `/` thành `redirect("/boi-kieu")` để người dùng vào thẳng trải nghiệm, loại bỏ hoàn toàn hero section và 2 thẻ giới thiệu thừa.
- **Tái thiết kế Header & Tab Navigation (`components/shared/SiteChrome.tsx`, `app/globals.css`)**:
  - Sửa lỗi rớt dòng mất thẩm mỹ ở viewport `360px` (trước đây chữ "CHỢ QUÊ" và 2 chip điều hướng bị bẻ đôi thành 2 dòng kèm gạch chân mặc định của thẻ `<a>`).
  - Tổ chức lại thành Header nhận diện sự kiện gọn nhẹ + thanh chuyển 2 tab segmented (`Lộc Kiều` / `Việt Phục`) với trạng thái kích hoạt `aria-current="page"` rõ ràng.
  - Thay dải sọc chéo thô (`.pattern-band`) bằng dải nhấn kỷ hà Việt Nam tinh tế `4px` và ấn triện SVG tối giản.
  - Thu gọn Footer thành 1 dòng gọn gàng, vẫn giữ nguyên tuyệt đối câu lưu ý bắt buộc của ban tổ chức (`Lộc Kiều chỉ mang tính tham khảo, không phán quyết tương lai.`).
- **Thêm favicon SVG (`app/icon.svg`)**: khắc phục lỗi 404 `/favicon.ico` trên console trình duyệt.
- **Xóa dead code không sử dụng**: gỡ bỏ `components/camera/CameraCapture.tsx`, `components/camera/index.ts` và `lib/camera.ts` (mã camera sau chưa bao giờ được import, giữ nguyên camera trước `capture="user"` theo chốt chủ sở hữu).

## 2. Typography & Chữ Hán thư pháp

- **Tích hợp bộ font thương hiệu `SVN-Gilroy` (`app/layout.tsx`, `app/globals.css`, `public/fonts/`)**:
  - Chữ thường (400–500): `SVN-Gilroy-Medium.otf`.
  - Chữ đậm (600–700): `SVN-Gilroy-SemiBold.otf`.
  - Nạp đồng bộ qua `next/font/local` và `@font-face` cho cả giao diện web và Canvas 2D xuất 3 ảnh PNG.
- **Sửa lỗi font chữ Hán CJK**: thay `Noto+Serif+CJK+TC` (không hợp lệ trên Google Fonts CSS2) bằng `Noto+Serif+TC` (weights `600;700`), giúp chữ Hán đại tự và câu đối hiển thị đúng dáng thư pháp Songti có chân trên cả giao diện web và ảnh PNG xuất ra.
- **Loại bỏ hoàn toàn nội dung phòng thủ, mã nội bộ và trích dẫn dư thừa**: gỡ bỏ mã quẻ (`Quẻ EDU-03`), dòng `"Nguồn câu đối: Sáng tác mới... (Nhóm G2)"`, trích dẫn `"Ảnh tư liệu: Gia đình..."`, `"Nguồn tư liệu & bản quyền"` và các thông điệp phòng thủ trên cả UI và 3 ảnh kỷ niệm PNG.
- **Ảnh màu cổ phục chất lượng cao cho cả Nam và Nữ (`720×960px`) & nâng cấp tham chiếu AI**:
  - Bổ sung đủ 6 ảnh màu cổ phục Việt Nam chuẩn mỹ thuật cho cả **Phiên bản Nữ** (`vf01-female.jpg`, `vf02-female.jpg`, `vf03-female.jpg`) và **Phiên bản Nam** (`vf01-male.jpg`, `vf02-male.jpg`, `vf03-male.jpg`), đều `720×960px`.
  - Thêm bộ chuyển `Phiên bản Nữ / Phiên bản Nam` trong [CostumePicker.tsx](components/portrait/CostumePicker.tsx), gửi kèm trường `gender` tới `POST /api/portrait`.
  - Cập nhật [app/api/portrait/route.ts](app/api/portrait/route.ts), [lib/costumes.ts](lib/costumes.ts) và [lib/gemini.ts](lib/gemini.ts): tạo bộ 6 ảnh trang phục màu đã cắt bỏ phần mặt mẫu (`vf01-03-female-garment.jpg`, `vf01-03-male-garment.jpg`) và sắp xếp payload đúng chuẩn Gemini Image Composition (**Ảnh 1 = trang phục không mặt**, **Ảnh 2 = chân dung người dùng** — gương mặt duy nhất trong request, **Text prompt đặt sau cùng**) kèm chuẩn hóa xoay EXIF (`sharp.rotate()`) để AI không bao giờ sao chép mặt mẫu hay trả lại ảnh nguyên xi.

## 3. Tính năng Lộc Kiều (`/boi-kieu`)

- **Progressive Disclosure (`app/boi-kieu/page.tsx`)**: tách rõ 3 trạng thái `Chọn lĩnh vực → Nghi thức gieo quẻ (~820ms, tức thì khi bật reduced-motion) → Hiển thị kết quả tập trung`, không còn xếp chồng toàn bộ form và kết quả gây rối mắt.
- **Lưới 6 lĩnh vực trực quan (`components/kieu/CategoryPicker.tsx`)**: chuyển từ các chip rớt dòng lộn xộn kèm nhãn debug `(4)` sang lưới 2×3 (mobile) / 3×2 (tablet+) có icon Lucide thống nhất, trạng thái chọn rõ ràng, chạm dễ bằng một tay.
- **Trình bày Quẻ Kiều (`components/kieu/FortuneCard.tsx`)**: khung thơ lục bát căn giữa trang trọng, phân cấp rõ Luận giải & Lời khuyên, giữ link đối chiếu ấn bản nguồn.
- **Trình bày Chữ Tặng & Câu Đối (`components/kieu/CoupletCard.tsx`)**:
  - Đưa Đại tự chữ tặng vào khung ô vuông đỏ son có chiều sâu mỹ thuật.
  - Hiển thị hai vế câu đối viết dọc thành 2 liễn đối cân đối (**Vế dưới bên TRÁI, Vế trên bên PHẢI**), khắc phục lỗi chữ Hán bị bẻ ngang thành 5+2 ký tự ở màn hình `360px`.
- **Nút tải ảnh & lượt mới**: tách 2 nút riêng nổi bật (`Lưu ảnh Quẻ Kiều`, `Lưu ảnh Câu đối`), truyền kèm tên người dùng (nếu có nhập) lên ảnh kỷ niệm, bổ sung thông báo trạng thái và nút `Gieo quẻ mới` dễ tiếp cận.

## 4. Tính năng Việt Phục (`/co-phuc`)

- **Chuẩn hóa 100% tiếng Việt có dấu (`app/co-phuc/page.tsx`, `PortraitCapture.tsx`, `PortraitResult.tsx`)**: thay thế toàn bộ chuỗi tiếng Việt không dấu từ bản baseline và ánh xạ thông điệp lỗi theo mã lỗi API về tiếng Việt có dấu tự nhiên, dễ hiểu (không chạm vào file API server).
- **Trình bày 3 cổ phục bằng hình ảnh trực quan (`components/portrait/CostumePicker.tsx`)**:
  - Hiển thị trực tiếp 3 ảnh tư liệu đã kiểm định bản quyền (`vf01-ref.jpg`, `vf02-ref.jpg`, `vf03-ref.jpg`) thành lưới 3 cột trực quan với trạng thái chọn Xanh Chàm và dấu tích rõ nét.
  - Thu gọn phần mô tả thành 1 câu điểm nhấn cốt lõi (bỏ tường văn bản lịch sử dài), giữ hiển thị thường trực dòng ghi công bản quyền bắt buộc `CC BY-SA 4.0` cho VF02 và gom danh sách tư liệu lịch sử/nguồn ảnh vào khối mở rộng `Nguồn tư liệu & bản quyền`.
  - **Sửa lỗi kỹ thuật từ baseline**: khắc phục lỗi `href` bị `undefined` và cảnh báo React missing `key` do component cũ đọc `r.fileUrl` thay vì `r.pageUrl` trong `data/costumes.json`.
- **Luồng chụp/tải ảnh, Consent, Loading & Error**:
  - Thêm thanh tiến trình 3 bước (`Cổ phục → Ảnh → Kết quả`), mở dần bước chụp/tải ảnh sau khi chọn cổ phục.
  - Giữ nguyên camera trước (`capture="user"`), bổ sung hướng dẫn chụp ảnh 3 ý ngắn gọn, xem trước tỷ lệ `4:5` bảo toàn vùng khuôn mặt (`object-position: center 20%`).
  - Nâng cấp trạng thái loading AI với vòng quay dịu nhẹ và thông điệp theo từng giai đoạn.
  - Đảm bảo khi gặp lỗi API không làm mất cổ phục đã chọn, ảnh đã tải lên hay trạng thái đồng ý để người dùng thử lại trong một chạm.

## 5. Hoàn thiện mỹ thuật 3 sản phẩm ảnh kỷ niệm PNG (`1080×1350`)

- **Nâng cấp `lib/image-export.ts`** (giữ nguyên contract, kích thước `1080×1350`, kiểm tra `reviewed === true` và bố cục vế trên phải / vế dưới trái):
  - Khắc phục toàn bộ tiêu đề/nhãn không dấu trong ảnh PNG cũ (`Loc Kieu` → `Lộc Kiều`, `Chu Tang & Cau Doi` → `Chữ Tặng & Câu Đối`, `Ve tren`/`Ve duoi` → `VẾ TRÊN`/`VẾ DƯỚI`, `Luan giai`/`Loi khuyen` → `LUẬN GIẢI`/`LỜI KHUYÊN`, tên 6 lĩnh vực đầy đủ dấu).
  - Loại bỏ URL mã hóa phần trăm dài 164 ký tự gây xấu bố cục; thay bằng định dạng đối chiếu ngắn gọn kèm tên miền (`thivien.net`, `vi.wikisource.org`).
  - Thiết kế lại khung giấy dó Ivory, viền đôi đỏ son, 4 góc kỷ hà Việt Nam, ô Đại tự kèm ấn triện `LỘC`, liễn đối trục đỏ và chữ Hán `Noto Serif TC`.
- **Tạo mới `lib/portrait-export.ts` (Sản phẩm tải xuống #3)**:
  - Xuất ảnh chân dung Việt Phục có khung kỷ niệm CHỢ QUÊ 2026 (`1080×1350`, Xanh Chàm + Ivory), giữ đúng tỷ lệ `4:5` không biến dạng, kèm tên cổ phục, niên đại, credit tư liệu bắt buộc và ghi chú AI ngắn gọn.

## 6. Tệp bảo vệ giữ nguyên vẹn tuyệt đối (đối chiếu SHA-256)

Không chỉnh sửa một byte nào đối với:
- `data/fortunes.json` (`375b15c49e77dfb5a64eaba41f7473ef3820926509b2255de98e70ba1266ca74`)
- `data/costumes.json` (`9b9c81dfce449a703f0c2ef2d3329a5597649f03695650e46251330ee0e33cc1`)
- `app/api/portrait/route.ts` (`05648a5207f71faf9a4d237dfa9b35868f752026fc44e7fb2a67514b3237e017`)
- `lib/gemini.ts` (`7301360e50f91aad9799243c1335082e9020de40a39572b651a05d0a5097bd31`)
- `lib/validation.ts` (`72fe917c37cce0464795ccd562b3e25f2ddd396fe266996152cf70259c0af050`)
- `lib/costumes.ts` (`e184ac5bb7e41d27f57a3189df1a36bf1ea50729c4c06a187288049b9abc3b64`)
- `public/costumes/vf01-ref.jpg`, `vf02-ref.jpg`, `vf03-ref.jpg`

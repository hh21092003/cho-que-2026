# data/fortunes.json - Lộc Kiều

## Trạng thái (30/11/2026, 13:00 ICT - M6 tích hợp)

**ĐÃ CÓ DỮ LIỆU: 24 quẻ đã kiểm định (reviewed === true), 4 quẻ/nhóm x 6 nhóm.**

Gemini (G01) bàn giao 13:00 vào thư mục 03 - GEMINI DELIVERABLES, lead kiểm
chứng và M6 copy NGUYÊN VẸN vào file này (không sửa nội dung). Kiểm định G5:
24/24 PASS (2 câu lục bát liền nhau, luận 40-60 từ, khuyên 50-80 từ, câu đối
thất ngôn đủ 7 trường, 24 chữ Hán không trùng, ấn bản Bùi Kỷ - Trần Trọng Kim).

## Quy tắc

- Chỉ Gemini (G01) điền dữ liệu vào file này, theo đúng contract trong
  `00 - MASTER PLAN` v1.0. M2 không tự bịa thơ Kiều, câu đối, luận giải, và
  không tự gán `reviewed: true`.
- Chỉ quẻ có `reviewed === true` VÀ vượt qua `lib/validation.ts` mới được
  hiển thị trên production. Quẻ `reviewed === false` không bao giờ lên production.
- Mục tiêu: 30 quẻ (tối thiểu 18 đã kiểm định), 6 nhóm, 5 quẻ/nhóm
  (fallback 3 quẻ/nhóm).

## Contract (mỗi phần tử của mảng)

```json
{
  "id": "EDU-01",
  "category": "EDU",
  "title": "Tên quẻ",
  "poem": ["Câu lục (câu 1)", "Câu bát (câu 2)"],
  "source": {
    "edition": "Tên ấn bản Quốc ngữ xác định",
    "lines": "Câu 1-2 (số dòng trong ấn bản)",
    "url": "https://... (link nguồn nếu có)"
  },
  "explanation": "Luận giải 40-60 từ.",
  "advice": "Lời khuyên 50-80 từ.",
  "luckyCharacter": { "han": "字", "hanViet": "Âm Hán Việt", "meaning": "Nghĩa" },
  "couplet": {
    "upperHan": "Vế trên (chữ Hán)",
    "lowerHan": "Vế dưới (chữ Hán)",
    "upperHanViet": "Âm Hán Việt vế trên",
    "lowerHanViet": "Âm Hán Việt vế dưới",
    "upperMeaning": "Dịch nghĩa vế trên",
    "lowerMeaning": "Dịch nghĩa vế dưới",
    "attribution": "Sưu tầm | Sáng tác - ghi rõ nguồn/tác giả"
  },
  "reviewed": true
}
```

## Nhóm (category)

| Mã | Nhóm |
|----|------|
| EDU | Học hành - thi cử |
| LOV | Tình duyên |
| CAR | Công danh - sự nghiệp |
| WEA | Tài lộc - kinh doanh |
| PEA | Gia đạo - bình an |
| FUT | Định hướng tương lai |

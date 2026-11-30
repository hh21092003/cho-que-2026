"use client";

import { useMemo, useState } from "react";
import { Download, Sparkles } from "lucide-react";
import fortunesRaw from "@/data/fortunes.json";
import {
  countByCategory,
  filterReviewedFortunes,
  pickRandomFortune,
} from "@/lib/validation";
import type { Fortune, FortuneCategory } from "@/lib/validation";
import { CategoryPicker } from "@/components/kieu/CategoryPicker";
import { FortuneCard } from "@/components/kieu/FortuneCard";
import { CoupletCard } from "@/components/kieu/CoupletCard";
import { downloadPNG, exportFortunePNG } from "@/lib/image-export";

/**
 * app/boi-kieu/page.tsx - M2 (Lộc Kiều).
 *
 * Luồng: chọn 1 trong 6 nhóm -> nhập tên tùy chọn -> bốc quẻ ngẫu nhiên
 * trong nhóm, CHỈ từ dữ liệu đã kiểm định (reviewed === true và vượt qua
 * lib/validation.ts). Không gọi AI realtime, không phán quyết tương lai.
 *
 * TRẠNG THÁI DỮ LIỆU 30/11/2026 13:00 ICT (M6): data/fortunes.json da co
 * 24 que da kiem dinh cua Gemini (4 que/nhom x 6 nhom, reviewed === true).
 * Trang loc cung qua lib/validation.ts truoc khi boc.
 */

export default function BoiKieuPage() {
  // Lọc cứng ngay từ dữ liệu thô: quẻ chưa duyệt hoặc sai contract
  // không bao giờ lọt vào danh sách bốc.
  const { valid: reviewedFortunes } = useMemo(
    () => filterReviewedFortunes(fortunesRaw),
    []
  );
  const counts = useMemo(() => countByCategory(reviewedFortunes), [reviewedFortunes]);

  const [category, setCategory] = useState<FortuneCategory>("EDU");
  const [name, setName] = useState("");
  const [drawn, setDrawn] = useState<Fortune | null>(null);
  const [exportNotice, setExportNotice] = useState("");

  const hasData = reviewedFortunes.length > 0;
  const hasCategoryData = counts[category] > 0;
  const displayName = name.trim();

  function handleDraw() {
    const fortune = pickRandomFortune(reviewedFortunes, category);
    if (fortune) {
      setDrawn(fortune);
      setExportNotice("");
    }
  }

  // M5 tích hợp 12:46: lib/image-export.ts đã có (M4 bàn giao 12:45),
  // nối nút tải sang export thật: ảnh 1 loc-kieu-ID.png (thơ, nguồn, luận),
  // ảnh 2 cau-doi-ID.png (chữ tặng, câu đối, phiên âm, dịch nghĩa),
  // PNG 1080x1350, vế trên ở phải, vế dưới ở trái.
  const [exporting, setExporting] = useState(false);

  async function handleExport(kind: "fortune" | "couplet") {
    if (!drawn || exporting) return;
    setExporting(true);
    setExportNotice("Đang tạo ảnh PNG, bạn chờ một chút...");
    try {
      const result = await exportFortunePNG(drawn, kind === "fortune" ? 1 : 2);
      downloadPNG(result.blob, result.filename);
      const warn =
        result.warnings.length > 0 ? ` Lưu ý: ${result.warnings.join(" ")}` : "";
      setExportNotice(`Đã tải ${result.filename} (1080x1350).${warn}`);
    } catch (err) {
      setExportNotice(
        `Không tạo được ảnh PNG: ${err instanceof Error ? err.message : "lỗi không rõ"}. Bạn thử lại sau.`
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="container">
      <section className="module-hero module-hero--red">
        <h1>Lộc Kiều</h1>
        <p>
          Bạn chọn một lĩnh vực, bốc một quẻ tuyển chọn từ Truyện Kiều và nhận
          câu đối chữ Hán tặng kèm. Quẻ chỉ mang tính tham khảo, không phán
          quyết tương lai.
        </p>
      </section>

      {!hasData ? (
        <div
          className="card card--red"
          role="alert"
          style={{ marginBottom: 16 }}
        >
          <h2 style={{ color: "var(--heritage-red)" }}>
            Chưa có quẻ đã kiểm định - đang chờ Gemini bàn giao
          </h2>
          <p style={{ marginBottom: 0 }}>
            Hiện chưa có quẻ nào đã kiểm định để bốc. Dữ liệu quẻ do Gemini
            bàn giao sau khi kiểm tra nguồn thơ, luận giải và câu đối. Bạn vui
            lòng quay lại sau khi dữ liệu được cập nhật.
          </p>
        </div>
      ) : null}

      <CategoryPicker
        selected={category}
        counts={counts}
        onSelect={(next) => {
          setCategory(next);
          setDrawn(null);
          setExportNotice("");
        }}
        disabled={!hasData}
      />

      <div style={{ marginBottom: 16 }}>
        <label
          htmlFor="boi-kieu-name"
          style={{ display: "block", fontWeight: 700, marginBottom: 8 }}
        >
          2. Tên của bạn (tùy chọn, để cá nhân hóa quẻ)
        </label>
        <input
          id="boi-kieu-name"
          type="text"
          value={name}
          maxLength={50}
          placeholder="Ví dụ: Minh Anh"
          onChange={(event) => setName(event.target.value)}
          style={{
            width: "100%",
            minHeight: 48,
            padding: "12px 16px",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border)",
            fontFamily: "var(--font-body)",
            fontSize: 16,
            background: "var(--white)",
            color: "var(--ink)",
          }}
        />
      </div>

      <button
        type="button"
        className="btn btn--red btn--block"
        onClick={handleDraw}
        disabled={!hasData || !hasCategoryData}
        style={{ marginBottom: 8 }}
      >
        <Sparkles size={18} aria-hidden="true" /> Bốc quẻ
      </button>
      {hasData && !hasCategoryData ? (
        <p className="small muted" role="status">
          Nhóm này chưa có quẻ đã kiểm định. Bạn hãy chọn nhóm khác.
        </p>
      ) : null}
      {!hasData ? (
        <p className="small muted" role="status">
          Nút bốc quẻ đang tắt vì chưa có quẻ đã kiểm định.
        </p>
      ) : null}

      {drawn ? (
        <div style={{ display: "grid", gap: 16, marginTop: 16 }}>
          <FortuneCard fortune={drawn} displayName={displayName || undefined} />
          <CoupletCard couplet={drawn.couplet} />

          <div style={{ display: "grid", gap: 8 }}>
            <button
              type="button"
              className="btn btn--outline btn--block"
              onClick={() => handleExport("fortune")}
            >
              <Download size={18} aria-hidden="true" /> Tải ảnh quẻ (PNG 1080x1350)
            </button>
            <button
              type="button"
              className="btn btn--outline btn--block"
              onClick={() => handleExport("couplet")}
            >
              <Download size={18} aria-hidden="true" /> Tải ảnh câu đối (PNG 1080x1350)
            </button>
            {exportNotice ? (
              <p className="small" role="status" style={{ marginBottom: 0 }}>
                {exportNotice}
              </p>
            ) : null}
          </div>

          <p className="small muted">
            Quẻ được tuyển chọn từ Truyện Kiều theo ấn bản đã ghi ở trên. Nội
            dung chỉ mang tính tham khảo, không phán quyết tương lai.
          </p>
        </div>
      ) : null}
    </div>
  );
}

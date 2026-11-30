"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import fortunesRaw from "@/data/fortunes.json";
import {
  CATEGORY_LABELS,
  countByCategory,
  filterReviewedFortunes,
  pickRandomFortune,
} from "@/lib/validation";
import type { Fortune, FortuneCategory } from "@/lib/validation";
import { CategoryPicker } from "@/components/kieu/CategoryPicker";
import { FortuneCard } from "@/components/kieu/FortuneCard";
import { CoupletCard } from "@/components/kieu/CoupletCard";
import { downloadPNG, exportFortunePNG } from "@/lib/image-export";

type Phase = "select" | "drawing" | "result";

/**
 * app/boi-kieu/page.tsx — Trải nghiệm Lộc Kiều.
 * Luồng progressive disclosure: Chọn lĩnh vực → Gieo quẻ → Nhận quẻ & câu đối → Lưu 2 ảnh PNG.
 * Chỉ bốc từ bộ 24 quẻ đã kiểm định (reviewed === true) qua lib/validation.ts.
 */
export default function BoiKieuPage() {
  const { valid: reviewedFortunes } = useMemo(
    () => filterReviewedFortunes(fortunesRaw),
    [],
  );
  const counts = useMemo(
    () => countByCategory(reviewedFortunes),
    [reviewedFortunes],
  );

  const [category, setCategory] = useState<FortuneCategory>("EDU");
  const [name, setName] = useState("");
  const [phase, setPhase] = useState<Phase>("select");
  const [drawn, setDrawn] = useState<Fortune | null>(null);
  const [exportingKind, setExportingKind] = useState<"fortune" | "couplet" | null>(null);
  const [exportStatus, setExportStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const drawTimerRef = useRef<number | null>(null);
  const resultTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (drawTimerRef.current !== null) {
        window.clearTimeout(drawTimerRef.current);
      }
    };
  }, []);

  const hasData = reviewedFortunes.length > 0;
  const hasCategoryData = counts[category] > 0;
  const displayName = name.trim();

  function handleDraw() {
    if (!hasData || !hasCategoryData || phase === "drawing") return;
    const fortune = pickRandomFortune(reviewedFortunes, category);
    if (!fortune) return;

    setExportStatus(null);

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setDrawn(fortune);
      setPhase("result");
      return;
    }

    setPhase("drawing");
    drawTimerRef.current = window.setTimeout(() => {
      setDrawn(fortune);
      setPhase("result");
      drawTimerRef.current = null;
      window.requestAnimationFrame(() => {
        resultTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }, 820);
  }

  function handleReset() {
    if (drawTimerRef.current !== null) {
      window.clearTimeout(drawTimerRef.current);
      drawTimerRef.current = null;
    }
    setDrawn(null);
    setExportStatus(null);
    setPhase("select");
  }

  async function handleExport(kind: "fortune" | "couplet") {
    if (!drawn || exportingKind) return;
    setExportingKind(kind);
    setExportStatus(null);
    try {
      const result = await exportFortunePNG(drawn, kind === "fortune" ? 1 : 2, {
        displayName: displayName || undefined,
      });
      downloadPNG(result.blob, result.filename);
      setExportStatus({
        type: "success",
        text:
          kind === "fortune"
            ? "Đã lưu ảnh Quẻ Kiều vào thiết bị."
            : "Đã lưu ảnh Câu đối vào thiết bị.",
      });
    } catch (err) {
      setExportStatus({
        type: "error",
        text: `Không tạo được ảnh PNG: ${
          err instanceof Error ? err.message : "lỗi không xác định"
        }. Bạn vui lòng thử lại.`,
      });
    } finally {
      setExportingKind(null);
    }
  }

  return (
    <div className="container feature-stack">
      {!hasData ? (
        <div className="alert alert--error" role="alert">
          <AlertCircle size={18} className="alert__icon" aria-hidden="true" />
          <span>Hiện chưa có dữ liệu quẻ kiểm định. Bạn vui lòng quay lại sau.</span>
        </div>
      ) : null}

      {phase === "select" ? (
        <section className="surface surface--red feature-stack" aria-label="Thiết lập gieo quẻ Lộc Kiều">
          <CategoryPicker
            selected={category}
            counts={counts}
            onSelect={(next) => {
              setCategory(next);
              setExportStatus(null);
            }}
            disabled={!hasData}
          />

          <div className="field-group">
            <label htmlFor="boi-kieu-name" className="field-label">
              Tên của bạn <span className="field-label__opt">(tùy chọn)</span>
            </label>
            <input
              id="boi-kieu-name"
              type="text"
              className="text-input"
              value={name}
              maxLength={50}
              autoComplete="given-name"
              placeholder="Ví dụ: Minh Anh — ghi tặng lên quẻ"
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <button
            type="button"
            className="btn btn--red btn--lg btn--block"
            onClick={handleDraw}
            disabled={!hasData || !hasCategoryData}
          >
            <Sparkles size={19} strokeWidth={2} aria-hidden="true" />
            Gieo quẻ Lộc Kiều
          </button>
        </section>
      ) : null}

      {phase === "drawing" ? (
        <section
          className="ritual-stage"
          role="status"
          aria-live="polite"
          aria-label="Đang gieo quẻ Lộc Kiều"
        >
          <div className="ritual-tube" aria-hidden="true">
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
              <rect
                x="10"
                y="13"
                width="16"
                height="18"
                rx="3"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M14 13L12.5 5.5M18 13V4M22 13L23.5 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path d="M10 19H26" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
          <h1 className="font-display ritual-stage__title">Đang gieo quẻ...</h1>
          <p className="ritual-stage__sub">
            Lĩnh vực: {CATEGORY_LABELS[category]}
          </p>
        </section>
      ) : null}

      {phase === "result" && drawn ? (
        <div ref={resultTopRef} className="feature-stack">
          <div className="result-bar">
            <span className="pill-badge pill-badge--red">
              {CATEGORY_LABELS[drawn.category]}
            </span>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={handleReset}
            >
              <RotateCcw size={15} strokeWidth={2} aria-hidden="true" />
              Gieo quẻ mới
            </button>
          </div>

          <FortuneCard
            fortune={drawn}
            displayName={displayName || undefined}
          />

          <CoupletCard
            couplet={drawn.couplet}
            luckyCharacter={drawn.luckyCharacter}
          />

          <section className="surface feature-stack" aria-label="Lưu ảnh kỷ niệm Lộc Kiều">
            <div className="export-actions export-actions--two">
              <button
                type="button"
                className="btn btn--red btn--lg btn--block"
                disabled={exportingKind !== null}
                onClick={() => handleExport("fortune")}
              >
                {exportingKind === "fortune" ? (
                  <Loader2 size={18} className="spin-icon" aria-hidden="true" />
                ) : (
                  <Download size={18} strokeWidth={2} aria-hidden="true" />
                )}
                {exportingKind === "fortune" ? "Đang tạo ảnh..." : "Lưu ảnh Quẻ Kiều"}
              </button>

              <button
                type="button"
                className="btn btn--red-outline btn--lg btn--block"
                disabled={exportingKind !== null}
                onClick={() => handleExport("couplet")}
              >
                {exportingKind === "couplet" ? (
                  <Loader2 size={18} className="spin-icon" aria-hidden="true" />
                ) : (
                  <Download size={18} strokeWidth={2} aria-hidden="true" />
                )}
                {exportingKind === "couplet" ? "Đang tạo ảnh..." : "Lưu ảnh Câu đối"}
              </button>
            </div>

            {exportStatus ? (
              <div
                className={`alert ${
                  exportStatus.type === "success" ? "alert--success" : "alert--error"
                }`}
                role="status"
                aria-live="polite"
              >
                {exportStatus.type === "success" ? (
                  <CheckCircle2 size={17} className="alert__icon" aria-hidden="true" />
                ) : (
                  <AlertCircle size={17} className="alert__icon" aria-hidden="true" />
                )}
                <span>{exportStatus.text}</span>
              </div>
            ) : null}

            <button
              type="button"
              className="btn btn--ghost btn--block"
              onClick={handleReset}
            >
              <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
              Chọn lĩnh vực khác và gieo quẻ mới
            </button>
          </section>
        </div>
      ) : null}
    </div>
  );
}

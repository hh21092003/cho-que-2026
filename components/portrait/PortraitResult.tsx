"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import type { Costume, PortraitGender } from "@/lib/costumes";
import { downloadCommemorativePortrait, getDisplayCostumeName } from "@/lib/portrait-export";

interface Props {
  imageDataUrl: string;
  costume: Costume;
  gender: PortraitGender;
  onRetry: () => void;
  onNew: () => void;
  retrying?: boolean;
}

/**
 * Trình bày ảnh chân dung Việt Phục tạo bởi AI ở vị trí trung tâm,
 * hỗ trợ xuất ảnh kỷ niệm PNG 1080x1350 đồng bộ nhận diện CHỢ QUÊ 2026.
 */
export default function PortraitResult({
  imageDataUrl,
  costume,
  gender,
  onRetry,
  onNew,
  retrying = false,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const displayTitle = getDisplayCostumeName(costume, gender);

  async function handleDownload() {
    if (saving) return;
    setSaving(true);
    setSaveNotice(null);
    try {
      await downloadCommemorativePortrait(imageDataUrl, costume, gender);
      setSaveNotice({
        type: "success",
        text: "Đã lưu ảnh kỷ niệm Việt Phục vào thiết bị.",
      });
    } catch (err) {
      setSaveNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Không thể xuất ảnh PNG lúc này. Bạn vui lòng thử lại.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="portrait-showcase">
      <div className="portrait-mat">
        <div className="portrait-mat__header">
          <span>CHỢ QUÊ 2026</span>
          <span>VIỆT PHỤC</span>
        </div>

        <div className="portrait-mat__image-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageDataUrl}
            alt={`Ảnh chân dung ${displayTitle}`}
            className="portrait-mat__img"
          />
        </div>

        <div className="portrait-mat__caption">
          <p className="portrait-mat__name">{displayTitle}</p>
          {costume.period ? (
            <p className="portrait-mat__period">{costume.period}</p>
          ) : null}
        </div>
      </div>

      <div className="portrait-result-actions">
        <button
          type="button"
          onClick={handleDownload}
          disabled={saving || retrying}
          className="btn btn--blue btn--lg btn--block"
        >
          {saving ? (
            <Loader2 size={18} className="spin-icon" aria-hidden="true" />
          ) : (
            <Download size={18} strokeWidth={2} aria-hidden="true" />
          )}
          {saving ? "Đang xuất ảnh kỷ niệm..." : "Lưu ảnh kỷ niệm (PNG)"}
        </button>

        {saveNotice ? (
          <div
            className={`alert ${
              saveNotice.type === "success" ? "alert--success" : "alert--error"
            }`}
            role="status"
            aria-live="polite"
          >
            {saveNotice.type === "success" ? (
              <CheckCircle2 size={17} className="alert__icon" aria-hidden="true" />
            ) : (
              <AlertCircle size={17} className="alert__icon" aria-hidden="true" />
            )}
            <span>{saveNotice.text}</span>
          </div>
        ) : null}

        <div className="portrait-result-actions__sub">
          <button
            type="button"
            onClick={onRetry}
            disabled={retrying || saving}
            className="btn btn--blue-outline"
          >
            <RefreshCw size={16} strokeWidth={2} aria-hidden="true" />
            Tạo lại
          </button>
          <button
            type="button"
            onClick={onNew}
            disabled={retrying || saving}
            className="btn btn--outline"
          >
            <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
            Lượt mới
          </button>
        </div>
      </div>
    </div>
  );
}

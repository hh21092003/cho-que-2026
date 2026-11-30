"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Check, Sparkles } from "lucide-react";
import CostumePicker from "@/components/portrait/CostumePicker";
import PortraitCapture from "@/components/portrait/PortraitCapture";
import PortraitResult from "@/components/portrait/PortraitResult";
import costumesData from "@/data/costumes.json";
import { loadCostumes, type PortraitGender } from "@/lib/costumes";
import { getDisplayCostumeName } from "@/lib/portrait-export";

type Status = "idle" | "loading" | "done" | "error";

const API_ERROR_VI: Record<string, string> = {
  RATE_LIMITED: "Bạn gửi quá nhiều yêu cầu trong thời gian ngắn. Vui lòng đợi vài phút rồi thử lại.",
  BAD_FORM: "Dữ liệu gửi lên chưa đúng định dạng. Bạn vui lòng thử lại.",
  CONSENT_REQUIRED: "Bạn cần đánh dấu đồng ý xử lý ảnh trước khi tạo ảnh cổ phục.",
  INVALID_COSTUME: "Mẫu cổ phục chưa hợp lệ. Bạn vui lòng chọn lại một trong ba mẫu.",
  MISSING_PORTRAIT: "Chưa có ảnh chân dung. Bạn vui lòng chụp hoặc tải ảnh lên.",
  INVALID_FILE_TYPE: "Vui lòng chọn tệp ảnh định dạng JPG, PNG hoặc WebP.",
  FILE_TOO_LARGE: "Ảnh vượt quá 2MB. Bạn vui lòng chọn ảnh dung lượng nhỏ hơn.",
  EMPTY_FILE: "Tệp ảnh trống. Bạn vui lòng chọn lại ảnh khác.",
  INVALID_IMAGE: "Tệp ảnh không đúng định dạng ảnh hợp lệ (JPEG, PNG, WebP). Bạn vui lòng chọn ảnh khác.",
  API_NOT_CONFIGURED: "Tính năng tạo ảnh AI hiện chưa được cấu hình trên máy chủ. Vui lòng thử lại sau.",
  MISSING_API_KEY: "Tính năng tạo ảnh AI hiện chưa sẵn sàng trên máy chủ. Vui lòng thử lại sau.",
  MISSING_MODEL: "Tính năng tạo ảnh AI hiện chưa sẵn sàng trên máy chủ. Vui lòng thử lại sau.",
  TIMEOUT: "Hệ thống AI phản hồi quá thời gian quy định. Bạn có thể bấm thử lại ngay.",
  RATE_LIMIT: "Hệ thống đang có nhiều lượt trải nghiệm cùng lúc. Bạn vui lòng đợi ít phút rồi thử lại.",
  SAFETY_BLOCKED: "Ảnh chưa phù hợp tiêu chuẩn an toàn xử lý. Bạn hãy thử một ảnh chân dung rõ mặt, đủ sáng hơn.",
  GEMINI_NO_IMAGE: "Hệ thống AI chưa trả về ảnh ở lượt này. Bạn bấm thử lại hoặc chọn ảnh chân dung khác nhé.",
  OUTPUT_TOO_LARGE: "Ảnh kết quả quá lớn để tải về trình duyệt. Bạn vui lòng thử lại.",
  UPSTREAM_ERROR: "Dịch vụ AI tạm thời gián đoạn. Bạn vui lòng thử lại sau ít phút.",
  AI_ERROR: "Dịch vụ AI tạm thời gián đoạn. Bạn vui lòng thử lại sau ít phút.",
};

const LOADING_STAGES = [
  "Đang tiếp nhận ảnh chân dung...",
  "Đang mô phỏng phom dáng và họa tiết cổ phục...",
  "Đang hoàn thiện ánh sáng và chi tiết chân dung...",
];

/**
 * app/co-phuc/page.tsx — Trải nghiệm Việt Phục bằng AI.
 * Luồng progressive disclosure: Chọn cổ phục → Chụp/tải ảnh + Đồng ý → AI xử lý → Xem & Lưu ảnh PNG.
 * Bảo toàn nguyên vẹn contract POST /api/portrait, camera trước, consent và privacy.
 */
export default function CoPhucPage() {
  const costumes = useMemo(() => loadCostumes(costumesData), []);
  const [gender, setGender] = useState<PortraitGender>("female");
  const [costumeId, setCostumeId] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [loadingStageIdx, setLoadingStageIdx] = useState(0);

  const step2Ref = useRef<HTMLElement | null>(null);
  const resultRef = useRef<HTMLElement | null>(null);

  const selected = costumes.find((c) => c.id === costumeId) ?? null;
  const loading = status === "loading";
  const canSubmit = Boolean(costumeId && file && consent && !loading);

  // Giải phóng Object URL khi unmount
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Chuyển thông điệp trạng thái nhẹ nhàng trong lúc AI đang tạo ảnh
  useEffect(() => {
    if (!loading) {
      setLoadingStageIdx(0);
      return;
    }
    const timer = window.setInterval(() => {
      setLoadingStageIdx((prev) =>
        prev < LOADING_STAGES.length - 1 ? prev + 1 : prev,
      );
    }, 4200);
    return () => window.clearInterval(timer);
  }, [loading]);

  const handleSelectCostume = (id: string) => {
    setCostumeId(id);
    setError(null);
    if (status === "error") setStatus("idle");
  };

  const handleFile = (f: File) => {
    if (!f.type.startsWith("image/")) {
      setError("Tệp bạn chọn không phải ảnh. Vui lòng chọn ảnh JPG, PNG hoặc WebP.");
      setStatus("error");
      return;
    }
    if (f.size > 2 * 1024 * 1024) {
      setError("Ảnh vượt quá 2MB. Bạn vui lòng chọn ảnh nhỏ hơn rồi thử lại.");
      setStatus("error");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setError(null);
    setStatus("idle");
    setResultUrl(null);
  };

  const submit = async () => {
    if (!canSubmit || !file || !costumeId) return;
    setStatus("loading");
    setError(null);
    try {
      const form = new FormData();
      form.append("portrait", file);
      form.append("costumeId", costumeId);
      form.append("gender", gender);
      form.append("consent", String(consent));
      const res = await fetch("/api/portrait", { method: "POST", body: form });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.success || !body.imageDataUrl) {
        const code = typeof body?.error?.code === "string" ? body.error.code : "";
        const localized =
          (code && API_ERROR_VI[code]) ||
          body?.error?.message ||
          `Máy chủ phản hồi chưa thành công (HTTP ${res.status}). Bạn vui lòng thử lại.`;
        throw new Error(localized);
      }
      setResultUrl(body.imageDataUrl as string);
      setStatus("done");
      window.requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Có lỗi xảy ra khi tạo ảnh. Bạn vui lòng thử lại sau ít phút.",
      );
      setStatus("error");
    }
  };

  const resetAll = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setResultUrl(null);
    setError(null);
    setStatus("idle");
  };

  const activeStep = status === "done" ? 3 : costumeId ? 2 : 1;

  return (
    <div className="container feature-stack">
      {/* Thanh tiến trình 3 bước gọn nhẹ */}
      <ol className="step-bar" aria-label="Tiến trình trải nghiệm Việt Phục" style={{ listStyle: "none", padding: 0, margin: 0 }}>
        <li
          className={`step-item ${
            activeStep === 1 ? "step-item--active" : "step-item--done"
          }`}
        >
          <span className="step-item__num" aria-hidden="true">
            {activeStep > 1 ? <Check size={12} strokeWidth={2.8} /> : "1"}
          </span>
          <span className="step-item__text">Cổ phục</span>
        </li>
        <li
          className={`step-item ${
            activeStep === 2
              ? "step-item--active"
              : activeStep > 2
              ? "step-item--done"
              : ""
          }`}
        >
          <span className="step-item__num" aria-hidden="true">
            {activeStep > 2 ? <Check size={12} strokeWidth={2.8} /> : "2"}
          </span>
          <span className="step-item__text">Ảnh</span>
        </li>
        <li className={`step-item ${activeStep === 3 ? "step-item--active" : ""}`}>
          <span className="step-item__num" aria-hidden="true">
            3
          </span>
          <span className="step-item__text">Kết quả</span>
        </li>
      </ol>

      {status === "done" && resultUrl && selected ? (
        <section
          ref={resultRef}
          aria-labelledby="portrait-result-heading"
          className="surface surface--blue"
        >
          <h1 id="portrait-result-heading" className="sr-only">
            Ảnh cổ phục {selected.name} của bạn
          </h1>
          <PortraitResult
            imageDataUrl={resultUrl}
            costume={selected}
            gender={gender}
            onRetry={submit}
            onNew={resetAll}
            retrying={loading}
          />
        </section>
      ) : (
        <>
          {/* Bước 1: Chọn phiên bản Nam/Nữ và 1 trong 3 mẫu cổ phục */}
          <section className="surface surface--blue" aria-labelledby="step-costume">
            <h1 id="step-costume" className="section-label section-label--blue">
              1. Chọn mẫu cổ phục
            </h1>
            <CostumePicker
              costumes={costumes}
              gender={gender}
              onGenderChange={(next) => {
                setGender(next);
                setError(null);
                if (status === "error") setStatus("idle");
              }}
              selectedId={costumeId}
              onSelect={handleSelectCostume}
              disabled={loading}
            />
          </section>

          {/* Bước 2: Mở dần khi đã chọn mẫu cổ phục (progressive disclosure) */}
          {selected ? (
            <section
              ref={step2Ref}
              className="surface feature-stack"
              aria-labelledby="step-capture"
            >
              <div>
                <h2 id="step-capture" className="section-label section-label--blue">
                  2. Chụp hoặc tải ảnh chân dung
                </h2>
                <PortraitCapture
                  previewUrl={previewUrl}
                  onFile={handleFile}
                  disabled={loading}
                />
              </div>

              {previewUrl ? (
                <div className="feature-stack">
                  <div>
                    <h2 className="section-label section-label--blue">
                      3. Xác nhận xử lý ảnh
                    </h2>
                    <label
                      className={`consent-box ${consent ? "consent-box--checked" : ""} ${
                        loading ? "consent-box--disabled" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={consent}
                        disabled={loading}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="consent-box__check"
                      />
                      <span className="consent-box__text">
                        Tôi đồng ý gửi ảnh chân dung để AI tạo ảnh{" "}
                        <strong>{getDisplayCostumeName(selected, gender)}</strong>.
                      </span>
                    </label>
                  </div>

                  {status === "error" && error ? (
                    <div className="alert alert--error" role="alert">
                      <AlertCircle size={18} className="alert__icon" aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                  ) : null}

                  {loading ? (
                    <div
                      className="ai-loading"
                      role="status"
                      aria-live="polite"
                      aria-label="Đang tạo ảnh cổ phục bằng AI"
                    >
                      <div className="ai-loading__ring" aria-hidden="true" />
                      <p className="ai-loading__title">
                        Đang tạo ảnh {getDisplayCostumeName(selected, gender)}
                      </p>
                      <p className="ai-loading__stage">
                        {LOADING_STAGES[loadingStageIdx]}
                      </p>
                      <p className="ai-loading__hint">
                        Quá trình xử lý thường mất khoảng 10–25 giây. Vui lòng giữ màn hình mở.
                      </p>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={submit}
                        disabled={!canSubmit}
                        className="btn btn--blue btn--lg btn--block"
                      >
                        <Sparkles size={19} strokeWidth={2} aria-hidden="true" />
                        {status === "error" ? "Thử tạo ảnh lại" : "Tạo ảnh Việt Phục"}
                      </button>

                      {!consent ? (
                        <p
                          className="portrait-preview__caption"
                          role="status"
                          style={{ marginTop: -4 }}
                        >
                          Vui lòng đánh dấu đồng ý ở mục 3 để bắt đầu tạo ảnh.
                        </p>
                      ) : null}
                    </>
                  )}
                </div>
              ) : status === "error" && error ? (
                <div className="alert alert--error" role="alert">
                  <AlertCircle size={18} className="alert__icon" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              ) : null}
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}

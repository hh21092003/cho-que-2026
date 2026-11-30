/**
 * app/co-phuc/page.tsx — Viet Phuc (M3).
 * Luong: chon mau -> chup/upload chan dung -> tick dong y gui AI (bat buoc)
 * -> tao anh -> xem/tai anh. Nut khoa khi dang gui. Loi co retry.
 * Dung class Design System cua M1 (container, module-hero--blue, card, btn).
 * Khong luu anh chu dong; anh chi gui toi /api/portrait khi ban bam nut tao anh.
 */
"use client";

import { useMemo, useState } from "react";
import CostumePicker from "@/components/portrait/CostumePicker";
import PortraitCapture from "@/components/portrait/PortraitCapture";
import PortraitResult from "@/components/portrait/PortraitResult";
import costumesData from "@/data/costumes.json";
import { loadCostumes } from "@/lib/costumes";

type Status = "idle" | "loading" | "done" | "error";

export default function CoPhucPage() {
  // Du lieu THAT cua Gemini (G02, 13:00 ICT): mang 3 mau da kiem dinh,
  // prompt la object { aspectRatio, positivePromptEn, negativePromptEn }.
  const costumes = useMemo(() => loadCostumes(costumesData), []);
  const [costumeId, setCostumeId] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const selected = costumes.find((c) => c.id === costumeId) ?? null;
  const loading = status === "loading";
  const canSubmit = !!costumeId && !!file && consent && !loading;

  const handleFile = (f: File) => {
    if (!f.type.startsWith("image/")) {
      setError("Ban chon file khong phai anh. Vui long chon file JPG, PNG hoac WebP.");
      setStatus("error");
      return;
    }
    if (f.size > 2 * 1024 * 1024) {
      setError("Anh vuot qua 2MB. Ban chon anh nho hon roi thu lai.");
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
      form.append("consent", String(consent));
      const res = await fetch("/api/portrait", { method: "POST", body: form });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.success || !body.imageDataUrl) {
        const msg =
          body?.error?.message ||
          `May chu tra loi khong thanh cong (HTTP ${res.status}).`;
        throw new Error(msg);
      }
      setResultUrl(body.imageDataUrl as string);
      setStatus("done");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Co loi khi tao anh. Ban thu lai sau it phut."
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

  return (
    <div className="container">
      <section className="module-hero module-hero--blue">
        <h1>Viet Phuc - Mac co phuc bang AI</h1>
        <p className="muted">
          Chon mot mau co phuc, chup hoac tai anh chan dung cua ban, roi de AI
          ghep trang phuc len anh. Anh ket qua co ti le 4:5, boi canh Viet Nam.
        </p>
      </section>

      <section aria-labelledby="step1">
        <h2>1. Chon mau co phuc</h2>
        <CostumePicker
          costumes={costumes}
          selectedId={costumeId}
          onSelect={setCostumeId}
          disabled={loading}
        />
        {selected?.disclaimer ? (
          <p className="small muted" style={{ marginTop: 8, fontStyle: "italic" }}>
            {selected.disclaimer}
          </p>
        ) : null}
      </section>

      <section aria-labelledby="step2" style={{ marginTop: 24 }}>
        <h2>2. Anh chan dung cua ban</h2>
        <PortraitCapture previewUrl={previewUrl} onFile={handleFile} disabled={loading} />
      </section>

      <section aria-labelledby="step3" style={{ marginTop: 24 }}>
        <h2>3. Dong y gui anh cho AI</h2>
        <label
          className="card card--blue"
          style={{
            display: "flex",
            gap: 10,
            alignItems: "flex-start",
            cursor: loading ? "not-allowed" : "pointer",
            fontSize: 14,
            lineHeight: 1.6,
          }}
        >
          <input
            type="checkbox"
            checked={consent}
            disabled={loading}
            onChange={(e) => setConsent(e.target.checked)}
            style={{ width: 20, height: 20, marginTop: 2, accentColor: "#173F89" }}
          />
          <span>
            Toi dong y gui anh chan dung cua toi cho dich vu AI (Gemini) de tao
            anh co phuc. Toi hieu anh se duoc gui ra khoi thiet bi toi, khong
            duoc luu chu dong tren may chu cua chuong trinh, va ket qua la anh
            do AI tao ra, khong cam ket giong tuyet doi hay chinh xac tuyet
            doi ve lich su.
          </span>
        </label>
      </section>

      {status === "error" && error && (
        <div
          role="alert"
          style={{
            marginTop: 16,
            padding: 12,
            borderRadius: 10,
            background: "#FDECEA",
            border: "1px solid #E57373",
            color: "#7A1F1F",
            fontSize: 14,
            lineHeight: 1.6,
          }}
        >
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={!canSubmit}
        className="btn btn--blue btn--block"
        style={{ marginTop: 20 }}
      >
        {loading ? "Dang tao anh, ban doi chut..." : "Tao anh co phuc"}
      </button>
      {!consent && costumeId && file && (
        <p className="small muted center" style={{ marginTop: 8 }}>
          Ban tick dong y o buoc 3 de mo nut tao anh.
        </p>
      )}

      {status === "done" && resultUrl && selected && (
        <section aria-labelledby="result" style={{ marginTop: 24 }}>
          <h2 id="result">Anh co phuc cua ban</h2>
          <PortraitResult
            imageDataUrl={resultUrl}
            costumeName={selected.name}
            disclaimer={selected.disclaimer}
            onRetry={submit}
            onNew={resetAll}
          />
        </section>
      )}
    </div>
  );
}

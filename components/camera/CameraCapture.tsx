"use client";

/**
 * components/camera/CameraCapture.tsx — Chup chan dung cho Viet Phuc.
 * Owner: M4 - Camera, Image Export, Mobile Compatibility.
 *
 * Luong: mo camera sau (mobile) -> xem truoc -> chup -> xem lai -> chup lai /
 * xac nhan. Neu khong co quyen / khong co camera / trinh duyet khong ho tro:
 * hien loi ro rang + fallback chon file anh (capture="environment" de mo
 * camera tren mobile). Khong luu anh, khong gui anh di: chi tra blob/dataUrl
 * ve cho component cha (M3) qua onConfirm.
 *
 * Mobile: playsInline + muted + autoPlay cho Safari iOS; nut dung class
 * .btn cua M1 (min-height 48px, >= 44px touch target).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, RefreshCw, Check, X } from "lucide-react";
import {
  CameraError,
  capturePhotoFromVideo,
  fileToDataUrl,
  getCameraStream,
  isCameraSupported,
  stopCameraStream,
} from "@/lib/camera";

export interface CameraCaptureResult {
  blob: Blob;
  dataUrl: string;
  source: "camera" | "upload";
}

interface CameraCaptureProps {
  onConfirm: (result: CameraCaptureResult) => void;
  onCancel?: () => void;
}

type Phase = "idle" | "requesting" | "live" | "preview" | "error";

export default function CameraCapture({ onConfirm, onCancel }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [photo, setPhoto] = useState<CameraCaptureResult | null>(null);
  const [busy, setBusy] = useState(false);

  const stopStream = useCallback(() => {
    stopCameraStream(streamRef.current);
    streamRef.current = null;
  }, []);

  // Tat camera khi unmount.
  useEffect(() => stopStream, [stopStream]);

  const startCamera = useCallback(async () => {
    setError(null);
    setPhoto(null);
    setPhase("requesting");
    try {
      const stream = await getCameraStream();
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) throw new Error("Khong tim thay khung video.");
      video.srcObject = stream;
      await video.play();
      setPhase("live");
    } catch (err) {
      stopStream();
      if (err instanceof CameraError) {
        setError({ code: err.code, message: err.message });
      } else {
        setError({
          code: "unknown",
          message: err instanceof Error ? err.message : "Khong mo duoc camera.",
        });
      }
      setPhase("error");
    }
  }, [stopStream]);

  const handleCapture = useCallback(async () => {
    const video = videoRef.current;
    if (!video || busy) return;
    setBusy(true);
    try {
      const shot = await capturePhotoFromVideo(video);
      setPhoto({ blob: shot.blob, dataUrl: shot.dataUrl, source: "camera" });
      stopStream();
      setPhase("preview");
    } catch (err) {
      setError({
        code: "unknown",
        message: err instanceof Error ? err.message : "Khong chup duoc anh.",
      });
      setPhase("error");
    } finally {
      setBusy(false);
    }
  }, [busy, stopStream]);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset de chon lai cung file van kich hoat onChange.
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      setPhoto({ blob: file, dataUrl, source: "upload" });
      stopStream();
      setError(null);
      setPhase("preview");
    } catch (err) {
      setError({
        code: "unknown",
        message: err instanceof Error ? err.message : "Khong doc duoc file anh.",
      });
      setPhase("error");
    } finally {
      setBusy(false);
    }
  }, [stopStream]);

  const handleRetake = useCallback(() => {
    setPhoto(null);
    setError(null);
    void startCamera();
  }, [startCamera]);

  const handleConfirm = useCallback(() => {
    if (photo) onConfirm(photo);
  }, [photo, onConfirm]);

  const openFilePicker = useCallback(() => fileInputRef.current?.click(), []);

  return (
    <div className="card card--blue">
      {/* Input file an: fallback khi khong co camera/quyen; capture="environment" mo camera sau tren mobile. */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Chon anh chan dung tu may"
      />

      {phase === "idle" && (
        <div className="center">
          <p>Chup anh chan dung cua ban de hoa than co phuc. Anh chi dung de tao anh, khong luu lai.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            <button type="button" className="btn btn--blue btn--block" onClick={startCamera}>
              <Camera size={20} aria-hidden /> Mo camera
            </button>
            <button type="button" className="btn btn--outline btn--block" onClick={openFilePicker}>
              <ImagePlus size={20} aria-hidden /> Chon anh tu may
            </button>
          </div>
          {!isCameraSupported() && (
            <p className="small muted" style={{ marginTop: 12 }}>
              Trinh duyet nay khong mo duoc camera truc tiep, ban hay chon anh tu may.
            </p>
          )}
        </div>
      )}

      {phase === "requesting" && (
        <p className="center">Dang mo camera, ban cho mot chut...</p>
      )}

      {phase === "live" && (
        <div>
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            aria-label="Khung hinh camera truoc"
            style={{ width: "100%", borderRadius: 12, background: "#000", display: "block" }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            <button
              type="button"
              className="btn btn--blue btn--block"
              onClick={handleCapture}
              disabled={busy}
            >
              <Camera size={20} aria-hidden /> {busy ? "Dang chup..." : "Chup anh"}
            </button>
            <button type="button" className="btn btn--outline btn--block" onClick={openFilePicker}>
              <ImagePlus size={20} aria-hidden /> Chon anh tu may thay vi chup
            </button>
            {onCancel && (
              <button type="button" className="btn btn--outline btn--block" onClick={onCancel}>
                <X size={20} aria-hidden /> Huy
              </button>
            )}
          </div>
        </div>
      )}

      {phase === "preview" && photo && (
        <div>
          <img
            src={photo.dataUrl}
            alt="Anh chan dung ban vua chup hoac chon"
            style={{ width: "100%", borderRadius: 12, display: "block" }}
          />
          <p className="small muted center" style={{ marginTop: 8 }}>
            {photo.source === "camera" ? "Anh vua chup." : "Anh ban vua chon tu may."} Kiem tra
            ro mat truoc khi dung.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            <button type="button" className="btn btn--blue btn--block" onClick={handleConfirm}>
              <Check size={20} aria-hidden /> Dung anh nay
            </button>
            <button type="button" className="btn btn--outline btn--block" onClick={handleRetake}>
              <RefreshCw size={20} aria-hidden /> Chup lai
            </button>
          </div>
        </div>
      )}

      {phase === "error" && error && (
        <div>
          <p role="alert">{error.message}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            <button type="button" className="btn btn--blue btn--block" onClick={openFilePicker}>
              <ImagePlus size={20} aria-hidden /> Chon anh tu may
            </button>
            <button type="button" className="btn btn--outline btn--block" onClick={startCamera}>
              <RefreshCw size={20} aria-hidden /> Thu mo camera lai
            </button>
            {onCancel && (
              <button type="button" className="btn btn--outline btn--block" onClick={onCancel}>
                <X size={20} aria-hidden /> Huy
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

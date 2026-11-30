"use client";

import { useRef } from "react";
import { Camera, Check, RefreshCw, Upload } from "lucide-react";

interface Props {
  previewUrl: string | null;
  onFile: (file: File) => void;
  disabled?: boolean;
}

/**
 * Chụp ảnh bằng camera trước (capture="user") hoặc tải ảnh chân dung từ thiết bị.
 */
export default function PortraitCapture({
  previewUrl,
  onFile,
  disabled = false,
}: Props) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
    e.target.value = "";
  };

  return (
    <div>
      {/* Giữ nguyên camera trước capture="user" */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="user"
        className="sr-only"
        aria-label="Chụp ảnh chân dung bằng camera trước"
        onChange={handleChange}
      />
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="Tải ảnh chân dung từ thiết bị"
        onChange={handleChange}
      />

      {!previewUrl ? (
        <>
          <div className="capture-actions">
            <button
              type="button"
              disabled={disabled}
              onClick={() => cameraRef.current?.click()}
              className="btn btn--blue"
            >
              <Camera size={18} strokeWidth={2} aria-hidden="true" />
              Chụp ảnh
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => uploadRef.current?.click()}
              className="btn btn--blue-outline"
            >
              <Upload size={18} strokeWidth={2} aria-hidden="true" />
              Tải ảnh lên
            </button>
          </div>

          <div className="photo-guide" aria-label="Hướng dẫn chụp ảnh nhanh">
            <span className="photo-guide__item">
              <Check size={13} aria-hidden="true" />
              Nhìn thẳng, rõ mặt
            </span>
            <span className="photo-guide__item">
              <Check size={13} aria-hidden="true" />
              Đủ ánh sáng
            </span>
            <span className="photo-guide__item">
              <Check size={13} aria-hidden="true" />
              JPG / PNG / WebP dưới 2MB
            </span>
          </div>
        </>
      ) : (
        <div className="portrait-preview">
          <div className="portrait-preview__frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Ảnh chân dung bạn vừa chọn"
              className="portrait-preview__img"
            />
          </div>

          <div className="capture-actions" style={{ width: "100%", maxWidth: 280 }}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => cameraRef.current?.click()}
              className="btn btn--outline btn--sm"
            >
              <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
              Chụp lại
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => uploadRef.current?.click()}
              className="btn btn--outline btn--sm"
            >
              <Upload size={15} strokeWidth={2} aria-hidden="true" />
              Đổi ảnh
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

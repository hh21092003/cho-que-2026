/**
 * components/portrait/PortraitCapture.tsx (M3)
 * Chup (camera truoc tren mobile) hoac upload anh chan dung.
 * Chi hien thi ban xem truoc o client; anh chi duoc gui khi ban bam nut tao anh
 * va da dong y. Khong tu dong upload.
 */
import { useRef } from "react";

interface Props {
  previewUrl: string | null;
  onFile: (file: File) => void;
  disabled?: boolean;
}

export default function PortraitCapture({ previewUrl, onFile, disabled }: Props) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
    e.target.value = "";
  };

  return (
    <div>
      {/* Input rieng cho camera: capture="user" mo camera truoc tren mobile. */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="user"
        hidden
        onChange={handleChange}
      />
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleChange}
      />
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          disabled={disabled}
          onClick={() => cameraRef.current?.click()}
          style={btnStyle}
        >
          Chup anh
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => uploadRef.current?.click()}
          style={btnStyle}
        >
          Tai anh len
        </button>
      </div>

      {previewUrl && (
        <div style={{ marginTop: 12 }}>
          <img
            src={previewUrl}
            alt="Anh chan dung ban vua chon, xem truoc khi gui cho AI"
            style={{
              width: "100%",
              maxWidth: 360,
              aspectRatio: "4 / 5",
              objectFit: "cover",
              borderRadius: 12,
              border: "1px solid #E8E2D7",
              display: "block",
            }}
          />
          <p style={{ fontSize: 13, color: "#6B7280", marginTop: 8, lineHeight: 1.5 }}>
            Day la anh xem truoc. Anh chi duoc gui cho dich vu AI khi ban tick dong y
            va bam "Tao anh co phuc".
          </p>
        </div>
      )}
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  flex: 1,
  padding: "12px 8px",
  borderRadius: 10,
  border: "1px solid #173F89",
  background: "#FFFFFF",
  color: "#173F89",
  fontWeight: 600,
  fontSize: 15,
  cursor: "pointer",
  fontFamily: "inherit",
};

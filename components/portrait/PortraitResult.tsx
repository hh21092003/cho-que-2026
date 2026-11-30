/**
 * components/portrait/PortraitResult.tsx (M3)
 * Hien thi anh co phuc do AI tra ve (ti le 4:5), tai xuong, thu lai.
 * TODO (nhan dien don vi to chuc): Master Plan yeu cau ghep nhan dien bang code.
 * Logo/wordmark chinh thuc chua co (Dieu kien chua xac nhan - Master Plan).
 * Khi co asset, them overlay nhan dien o day (goc duoi anh, khong che mat).
 * Hien tai KHONG ve logo gia, khong gan watermark gia.
 */
interface Props {
  imageDataUrl: string;
  costumeName: string;
  disclaimer?: string;
  onRetry: () => void;
  onNew: () => void;
}

export default function PortraitResult({ imageDataUrl, costumeName, disclaimer, onRetry, onNew }: Props) {
  return (
    <div>
      <img
        src={imageDataUrl}
        alt={`Anh co phuc ${costumeName} do AI tao tu anh chan dung cua ban`}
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
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <a
          href={imageDataUrl}
          download={`viet-phuc-${costumeName}.png`}
          style={{ ...btnPrimary, textDecoration: "none", textAlign: "center" }}
        >
          Tai anh xuong
        </a>
        <button type="button" onClick={onRetry} style={btnSecondary}>
          Tao lai
        </button>
        <button type="button" onClick={onNew} style={btnSecondary}>
          Anh khac
        </button>
      </div>
      <p style={{ fontSize: 13, color: "#6B7280", marginTop: 8, lineHeight: 1.5 }}>
        {disclaimer ||
          `Anh do AI tao theo mau ${costumeName}. Day la anh minh hoa trai nghiem, khong cam ket giong tuyet doi hay chinh xac tuyet doi ve lich su.`}
      </p>
    </div>
  );
}

const btnPrimary: React.CSSProperties = {
  flex: 1,
  padding: "12px 8px",
  borderRadius: 10,
  border: "none",
  background: "#173F89",
  color: "#FFFFFF",
  fontWeight: 700,
  fontSize: 15,
  cursor: "pointer",
  fontFamily: "inherit",
};

const btnSecondary: React.CSSProperties = {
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

/**
 * lib/portrait-export.ts — Xuất ảnh kỷ niệm chân dung Việt Phục (PNG 1080x1350).
 *
 * Thiết kế đồng bộ nhận diện CHỢ QUÊ 2026 (Heritage Blue #173F89 + Ivory #F8F5EE):
 * - Giữ nguyên tỷ lệ ảnh chân dung AI, không biến dạng, không che khuôn mặt.
 * - Typography SVN-Gilroy + Noto Serif Display, bố cục sạch sẽ, sang trọng.
 */

import type { Costume, PortraitGender } from "@/lib/costumes";
import { downloadPNG, EXPORT_HEIGHT, EXPORT_WIDTH, fitFontSize } from "@/lib/image-export";

export function getDisplayCostumeName(costume: Costume, gender: PortraitGender = "female"): string {
  if (gender === "male" && costume.id === "VF02") {
    return "Lễ phục Cung đình Triều Nguyễn";
  }
  return costume.name;
}

const BLUE = {
  primary: "#173F89",
  dark: "#0F2C63",
  border: "#B6C9EA",
  ivory: "#F8F5EE",
  paper: "#FFFDF9",
  line: "#E5DED0",
  ink: "#20232B",
  secondary: "#434752",
  muted: "#5C5F6B",
} as const;

function getResolvedFonts() {
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    const cs = getComputedStyle(document.documentElement);
    const displayVar = cs.getPropertyValue("--font-display-next").trim();
    const bodyVar = cs.getPropertyValue("--font-body-next").trim();
    return {
      display: displayVar
        ? `${displayVar}, "Noto Serif Display", "Noto Serif", Georgia, serif`
        : '"Noto Serif Display", "Noto Serif", Georgia, serif',
      body: bodyVar
        ? `${bodyVar}, "SVN-Gilroy", system-ui, sans-serif`
        : '"SVN-Gilroy", system-ui, sans-serif',
    };
  }
  return {
    display: '"Noto Serif Display", "Noto Serif", Georgia, serif',
    body: '"SVN-Gilroy", system-ui, sans-serif',
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Không đọc được ảnh chân dung để xuất PNG."));
    img.src = src;
  });
}

function drawCornerMotif(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: 1 | -1,
  sy: 1 | -1,
  color: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 28);
  ctx.lineTo(0, 0);
  ctx.lineTo(28, 0);
  ctx.moveTo(8, 18);
  ctx.lineTo(8, 8);
  ctx.lineTo(18, 8);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(14, 11);
  ctx.lineTo(17, 14);
  ctx.lineTo(14, 17);
  ctx.lineTo(11, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function portraitFilename(costume: Costume, gender: PortraitGender = "female"): string {
  const safeId = costume.id.replace(/[^A-Za-z0-9_-]/g, "_").toLowerCase();
  return `viet-phuc-${safeId}-${gender}-cho-que-2026.png`;
}

export async function exportPortraitPNG(
  imageDataUrl: string,
  costume: Costume,
  gender: PortraitGender = "female",
): Promise<{ blob: Blob; filename: string }> {
  if (typeof document === "undefined") {
    throw new Error("exportPortraitPNG chỉ chạy trên trình duyệt.");
  }

  const fonts = getResolvedFonts();
  if (document.fonts) {
    try {
      await Promise.race([
        Promise.all([
          document.fonts.load(`700 40px ${fonts.display}`, "Áo Nhật Bình"),
          document.fonts.load(`600 22px ${fonts.body}`, "CHỢ QUÊ 2026 VIỆT PHỤC"),
          document.fonts.load(`400 20px ${fonts.body}`, "Triều Nguyễn"),
        ]),
        new Promise((r) => setTimeout(r, 3000)),
      ]);
    } catch {
      /* tiếp tục với font sẵn có */
    }
  }

  const img = await loadImage(imageDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Không tạo được 2D canvas context.");

  const cx = EXPORT_WIDTH / 2;

  // 1. Nền giấy Ivory + Khung giấy sáng ấm
  ctx.fillStyle = BLUE.ivory;
  ctx.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);

  ctx.fillStyle = BLUE.paper;
  ctx.fillRect(36, 36, EXPORT_WIDTH - 72, EXPORT_HEIGHT - 72);

  // Viền đôi Heritage Blue
  ctx.strokeStyle = BLUE.primary;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, EXPORT_WIDTH - 72, EXPORT_HEIGHT - 72);

  ctx.strokeStyle = BLUE.border;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, EXPORT_WIDTH - 96, EXPORT_HEIGHT - 96);

  // Dải xanh trên - dưới
  ctx.fillStyle = BLUE.primary;
  ctx.fillRect(36, 36, EXPORT_WIDTH - 72, 8);
  ctx.fillRect(36, EXPORT_HEIGHT - 44, EXPORT_WIDTH - 72, 8);

  // 4 góc kỷ hà Việt Nam
  drawCornerMotif(ctx, 58, 58, 1, 1, BLUE.primary);
  drawCornerMotif(ctx, EXPORT_WIDTH - 58, 58, -1, 1, BLUE.primary);
  drawCornerMotif(ctx, 58, EXPORT_HEIGHT - 58, 1, -1, BLUE.primary);
  drawCornerMotif(ctx, EXPORT_WIDTH - 58, EXPORT_HEIGHT - 58, -1, -1, BLUE.primary);

  // 2. Header gọn sang trọng
  ctx.font = `600 22px ${fonts.body}`;
  ctx.fillStyle = BLUE.primary;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("CHỢ QUÊ 2026   ·   VIỆT PHỤC", cx, 76);

  // Đường trang trí hình thoi nhỏ
  ctx.strokeStyle = BLUE.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 170, 114);
  ctx.lineTo(cx - 14, 114);
  ctx.moveTo(cx + 14, 114);
  ctx.lineTo(cx + 170, 114);
  ctx.stroke();
  ctx.fillStyle = BLUE.primary;
  ctx.beginPath();
  ctx.moveTo(cx, 109);
  ctx.lineTo(cx + 6, 114);
  ctx.lineTo(cx, 119);
  ctx.lineTo(cx - 6, 114);
  ctx.closePath();
  ctx.fill();

  // 3. Khung ảnh chân dung trung tâm (tỷ lệ 4:5 chuẩn: 800 x 1000)
  const imgW = 800;
  const imgH = 1000;
  const imgX = (EXPORT_WIDTH - imgW) / 2;
  const imgY = 136;

  roundRect(ctx, imgX - 8, imgY - 8, imgW + 16, imgH + 16, 12);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = BLUE.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Vẽ ảnh giữ đúng tỷ lệ (không biến dạng, ưu tiên bảo toàn vùng khuôn mặt)
  ctx.save();
  roundRect(ctx, imgX, imgY, imgW, imgH, 8);
  ctx.clip();

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const targetRatio = imgW / imgH;
  const srcRatio = srcW / srcH;

  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  if (srcRatio > targetRatio) {
    sw = srcH * targetRatio;
    sx = (srcW - sw) / 2;
  } else if (srcRatio < targetRatio) {
    sh = srcW / targetRatio;
    sy = (srcH - sh) * 0.16;
  }
  ctx.drawImage(img, sx, sy, sw, sh, imgX, imgY, imgW, imgH);
  ctx.restore();

  // 4. Phần chú thích gọn đẹp bên dưới ảnh
  let cy = imgY + imgH + 26;
  const maxTextW = EXPORT_WIDTH - 160;
  const displayName = getDisplayCostumeName(costume, gender);
  const titleSize = fitFontSize(ctx, displayName, maxTextW, 36, 24, 700, fonts.display);
  ctx.font = `700 ${titleSize}px ${fonts.display}`;
  ctx.fillStyle = BLUE.dark;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(displayName, cx, cy);
  cy += titleSize + 10;

  if (costume.period) {
    ctx.font = `400 21px ${fonts.body}`;
    ctx.fillStyle = BLUE.secondary;
    ctx.fillText(costume.period, cx, cy);
    cy += 34;
  }

  ctx.font = `600 18px ${fonts.body}`;
  ctx.fillStyle = BLUE.muted;
  ctx.fillText("CHỢ QUÊ 2026   ·   TICES - Thang Long Heritage AI", cx, Math.min(cy, EXPORT_HEIGHT - 84));

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Không thể xuất ảnh PNG."))),
      "image/png",
    );
  });

  return { blob, filename: portraitFilename(costume, gender) };
}

export async function downloadCommemorativePortrait(
  imageDataUrl: string,
  costume: Costume,
  gender: PortraitGender = "female",
): Promise<string> {
  const { blob, filename } = await exportPortraitPNG(imageDataUrl, costume, gender);
  downloadPNG(blob, filename);
  return filename;
}

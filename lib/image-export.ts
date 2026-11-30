/**
 * lib/image-export.ts — Xuất 2 ảnh kỷ niệm PNG 1080x1350 cho Lộc Kiều.
 *
 * Bảo toàn contract chuẩn:
 * - Validate reviewed === true trước khi export (FortuneNotReviewedError).
 * - Kích thước 1080x1350 (tỷ lệ 4:5).
 * - Ảnh 1 (loc-kieu-ID.png): thơ Kiều, nguồn ngắn gọn đối chiếu được, luận giải, lời khuyên.
 * - Ảnh 2 (cau-doi-ID.png): đại tự chữ tặng, câu đối (vế trên bên PHẢI, vế dưới bên TRÁI),
 *   phiên âm Hán Việt, dịch nghĩa và nguồn câu đối.
 * - Đầy đủ dấu tiếng Việt và chữ Hán thư pháp (Noto Serif TC), chống tràn khung.
 */

export type FortuneCategory = "EDU" | "LOV" | "CAR" | "WEA" | "PEA" | "FUT";

export interface Fortune {
  id: string;
  category: FortuneCategory;
  title: string;
  poem: [string, string];
  source: { edition: string; lines: string; url: string };
  explanation: string;
  advice: string;
  luckyCharacter: { han: string; hanViet: string; meaning: string };
  couplet: {
    upperHan: string;
    lowerHan: string;
    upperHanViet: string;
    lowerHanViet: string;
    upperMeaning: string;
    lowerMeaning: string;
    attribution: string;
  };
  reviewed: boolean;
}

export interface ExportOptions {
  displayName?: string;
}

export const EXPORT_WIDTH = 1080;
export const EXPORT_HEIGHT = 1350;

export const COLORS = {
  red: "#A51D35",
  redDark: "#7E1428",
  redSoft: "#FBF1F2",
  redBorder: "#E3B8C0",
  blue: "#173F89",
  ivory: "#F8F5EE",
  paper: "#FFFDF9",
  border: "#E5DED0",
  gold: "#B4924C",
  ink: "#20232B",
  inkSecondary: "#434752",
  muted: "#5C5F6B",
  white: "#FFFFFF",
} as const;

export const CATEGORY_LABELS: Record<FortuneCategory, string> = {
  EDU: "Học hành · Thi cử",
  LOV: "Tình duyên",
  CAR: "Công danh · Sự nghiệp",
  WEA: "Tài lộc · Kinh doanh",
  PEA: "Gia đạo · Bình an",
  FUT: "Định hướng tương lai",
};

interface ResolvedFonts {
  display: string;
  serif: string;
  body: string;
  han: string;
}

function getResolvedFonts(): ResolvedFonts {
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    const cs = getComputedStyle(document.documentElement);
    const displayVar = cs.getPropertyValue("--font-display-next").trim();
    const serifVar = cs.getPropertyValue("--font-serif-next").trim();
    const bodyVar = cs.getPropertyValue("--font-body-next").trim();
    return {
      display: displayVar ? `${displayVar}, "Noto Serif Display", "Noto Serif", Georgia, serif` : '"Noto Serif Display", "Noto Serif", Georgia, serif',
      serif: serifVar ? `${serifVar}, "Noto Serif", Georgia, serif` : '"Noto Serif", Georgia, serif',
      body: bodyVar ? `${bodyVar}, "SVN-Gilroy", system-ui, sans-serif` : '"SVN-Gilroy", system-ui, sans-serif',
      han: '"Noto Serif TC", "Noto Serif CJK TC", "Songti TC", "PMingLiU", serif',
    };
  }
  return {
    display: '"Noto Serif Display", "Noto Serif", Georgia, serif',
    serif: '"Noto Serif", Georgia, serif',
    body: '"SVN-Gilroy", "Noto Serif", Georgia, serif',
    han: '"Noto Serif TC", "Noto Serif CJK TC", "Noto Serif", serif',
  };
}

export class FortuneNotReviewedError extends Error {
  constructor(id: string) {
    super(`Quẻ ${id} chưa được kiểm định (reviewed !== true), không thể xuất ảnh.`);
    this.name = "FortuneNotReviewedError";
  }
}

/** Validate đúng contract Master Plan; throw nếu thiếu trường hoặc chưa duyệt. */
export function validateFortuneForExport(fortune: Fortune): void {
  if (!fortune || typeof fortune !== "object") {
    throw new Error("Dữ liệu quẻ không hợp lệ.");
  }
  if (fortune.reviewed !== true) {
    throw new FortuneNotReviewedError(fortune.id || "(không rõ id)");
  }
  const missing: string[] = [];
  if (!fortune.id) missing.push("id");
  if (!fortune.category) missing.push("category");
  if (!fortune.title) missing.push("title");
  if (!Array.isArray(fortune.poem) || fortune.poem.length !== 2 || !fortune.poem[0] || !fortune.poem[1]) {
    missing.push("poem (cần đúng 2 câu)");
  }
  if (!fortune.source?.edition) missing.push("source.edition");
  if (!fortune.source?.lines) missing.push("source.lines");
  if (!fortune.explanation) missing.push("explanation");
  if (!fortune.advice) missing.push("advice");
  if (!fortune.luckyCharacter?.han) missing.push("luckyCharacter.han");
  if (!fortune.luckyCharacter?.hanViet) missing.push("luckyCharacter.hanViet");
  if (!fortune.couplet?.upperHan || !fortune.couplet?.lowerHan) missing.push("couplet.upperHan/lowerHan");
  if (!fortune.couplet?.upperHanViet || !fortune.couplet?.lowerHanViet) {
    missing.push("couplet.upperHanViet/lowerHanViet");
  }
  if (missing.length > 0) {
    throw new Error(`Quẻ ${fortune.id || "(không rõ id)"} thiếu trường: ${missing.join(", ")}.`);
  }
}

export interface FontLoadResult {
  loaded: string[];
  missing: string[];
}

/**
 * Chờ font tiếng Việt và chữ Hán (Noto Serif TC) tải xong trước khi vẽ canvas.
 */
export async function ensureFontsLoaded(sampleHan = "福祿壽達"): Promise<FontLoadResult> {
  const result: FontLoadResult = { loaded: [], missing: [] };
  if (typeof document === "undefined" || !document.fonts) return result;

  const fonts = getResolvedFonts();
  const requests: Array<{ key: string; spec: string; sample: string }> = [
    { key: "Display 700", spec: `700 64px ${fonts.display}`, sample: "Lộc Kiều CHỢ QUÊ" },
    { key: "Serif 400 italic", spec: `italic 400 38px ${fonts.serif}`, sample: "Trăm năm trong cõi người ta" },
    { key: "Serif 600", spec: `600 32px ${fonts.serif}`, sample: "Thăng Long" },
    { key: "Body 400", spec: `400 28px ${fonts.body}`, sample: "Luận giải và lời khuyên" },
    { key: "Body 600", spec: `600 28px ${fonts.body}`, sample: "Học hành Thi cử" },
    { key: "Noto Serif TC 700", spec: '700 120px "Noto Serif TC"', sample: sampleHan },
    { key: "Noto Serif TC 600", spec: '600 56px "Noto Serif TC"', sample: sampleHan },
  ];

  const timeout = (ms: number) =>
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));

  await Promise.all(
    requests.map(async (req) => {
      try {
        await Promise.race([document.fonts.load(req.spec, req.sample), timeout(6000)]);
        if (document.fonts.check(req.spec, req.sample)) {
          result.loaded.push(req.key);
        } else {
          result.missing.push(req.key);
        }
      } catch {
        result.missing.push(req.key);
      }
    }),
  );

  try {
    await Promise.race([document.fonts.ready, timeout(2500)]);
  } catch {
    /* tiếp tục với các font đã sẵn sàng */
  }
  return result;
}

// ---------------------------------------------------------------------------
// Text helpers: wrap + fit, không cắt chữ âm thầm
// ---------------------------------------------------------------------------

export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const raw of text.split("\n")) {
    const words = raw.split(/\s+/).filter(Boolean);
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
        continue;
      }
      if (current) lines.push(current);
      if (ctx.measureText(word).width > maxWidth) {
        let chunk = "";
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) chunk += ch;
          else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length > 0 ? lines : [""];
}

export function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight: number | string,
  family: string,
): number {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 2;
  }
  ctx.font = `${weight} ${minSize}px ${family}`;
  return minSize;
}

function setFont(ctx: CanvasRenderingContext2D, weight: number | string, size: number, family: string): void {
  ctx.font = `${weight} ${size}px ${family}`;
}

export interface DrawResult {
  overflow: boolean;
  warnings: string[];
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function drawWrappedBox(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: Box,
  startSize: number,
  minSize: number,
  weight: number | string,
  family: string,
  lineHeight: number,
  align: CanvasTextAlign = "left",
): { height: number; overflow: boolean; fontSize: number } {
  let size = startSize;
  let lines: string[] = [];
  while (size >= minSize) {
    setFont(ctx, weight, size, family);
    lines = wrapText(ctx, text, box.w);
    if (lines.length * size * lineHeight <= box.h) break;
    size -= 1;
  }
  setFont(ctx, weight, size, family);
  lines = wrapText(ctx, text, box.w);
  const totalHeight = lines.length * size * lineHeight;
  const overflow = totalHeight > box.h;
  const maxLines = Math.floor(box.h / (size * lineHeight));
  const visible = overflow ? lines.slice(0, Math.max(0, maxLines)) : lines;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  visible.forEach((line, i) => {
    ctx.fillText(line, box.x, box.y + i * size * lineHeight);
  });
  return { height: Math.min(totalHeight, box.h), overflow, fontSize: size };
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

/** Rút gọn khung hình bo tròn. */

// ---------------------------------------------------------------------------
// Khung mỹ thuật Di sản Việt Nam (Đỏ son — Lộc Kiều)
// ---------------------------------------------------------------------------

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
  // Họa tiết góc kỷ hà Việt Nam tiết chế (L-step + hình thoi nhỏ)
  ctx.beginPath();
  ctx.moveTo(0, 32);
  ctx.lineTo(0, 0);
  ctx.lineTo(32, 0);
  ctx.moveTo(8, 22);
  ctx.lineTo(8, 8);
  ctx.lineTo(22, 8);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(15, 11);
  ctx.lineTo(19, 15);
  ctx.lineTo(15, 19);
  ctx.lineTo(11, 15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDiamondDivider(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  halfSpan: number,
  color: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - halfSpan, y);
  ctx.lineTo(cx - 18, y);
  ctx.moveTo(cx + 18, y);
  ctx.lineTo(cx + halfSpan, y);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, y - 6);
  ctx.lineTo(cx + 8, y);
  ctx.lineTo(cx, y + 6);
  ctx.lineTo(cx - 8, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHeritageFrame(ctx: CanvasRenderingContext2D): void {
  // Nền giấy dó Ivory ấm
  ctx.fillStyle = COLORS.ivory;
  ctx.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);

  // Tờ giấy trong sáng ấm
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(40, 40, EXPORT_WIDTH - 80, EXPORT_HEIGHT - 80);

  // Viền đôi Đỏ Son
  ctx.strokeStyle = COLORS.red;
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, EXPORT_WIDTH - 80, EXPORT_HEIGHT - 80);

  ctx.strokeStyle = COLORS.redBorder;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(54, 54, EXPORT_WIDTH - 108, EXPORT_HEIGHT - 108);

  // Dải nhấn tinh tế trên và dưới
  ctx.fillStyle = COLORS.red;
  ctx.fillRect(40, 40, EXPORT_WIDTH - 80, 8);
  ctx.fillRect(40, EXPORT_HEIGHT - 48, EXPORT_WIDTH - 80, 8);

  // 4 góc kỷ hà Việt Nam
  drawCornerMotif(ctx, 64, 64, 1, 1, COLORS.red);
  drawCornerMotif(ctx, EXPORT_WIDTH - 64, 64, -1, 1, COLORS.red);
  drawCornerMotif(ctx, 64, EXPORT_HEIGHT - 64, 1, -1, COLORS.red);
  drawCornerMotif(ctx, EXPORT_WIDTH - 64, EXPORT_HEIGHT - 64, -1, -1, COLORS.red);
}

function drawHeader(
  ctx: CanvasRenderingContext2D,
  fonts: ResolvedFonts,
  title: string,
  subtitle?: string,
): number {
  const cx = EXPORT_WIDTH / 2;
  let y = 84;

  // Eyebrow nhận diện sự kiện
  setFont(ctx, 700, 19, fonts.body);
  ctx.fillStyle = COLORS.red;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("CHỢ QUÊ 2026   ·   TICES - THANG LONG HERITAGE AI", cx, y);
  y += 38;

  // Tiêu đề chính
  const titleSize = fitFontSize(ctx, title, EXPORT_WIDTH - 200, 62, 42, 700, fonts.display);
  setFont(ctx, 700, titleSize, fonts.display);
  ctx.fillStyle = COLORS.redDark;
  ctx.fillText(title, cx, y);
  y += titleSize + 14;

  if (subtitle) {
    setFont(ctx, 500, 24, fonts.body);
    ctx.fillStyle = COLORS.inkSecondary;
    ctx.fillText(subtitle, cx, y);
    y += 34;
  }

  drawDiamondDivider(ctx, cx, y + 10, 140, COLORS.red);
  return y + 32;
}

function drawFooter(ctx: CanvasRenderingContext2D, fonts: ResolvedFonts): void {
  const cx = EXPORT_WIDTH / 2;
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(96, EXPORT_HEIGHT - 114);
  ctx.lineTo(EXPORT_WIDTH - 96, EXPORT_HEIGHT - 114);
  ctx.stroke();

  setFont(ctx, 600, 21, fonts.body);
  ctx.fillStyle = COLORS.inkSecondary;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("CHỢ QUÊ 2026   ·   TICES - Thang Long Heritage AI", cx, EXPORT_HEIGHT - 94);
}

function drawSectionHeading(
  ctx: CanvasRenderingContext2D,
  fonts: ResolvedFonts,
  label: string,
  x: number,
  y: number,
): number {
  ctx.fillStyle = COLORS.red;
  roundRect(ctx, x, y + 4, 5, 24, 2.5);
  ctx.fill();

  setFont(ctx, 700, 24, fonts.body);
  ctx.fillStyle = COLORS.red;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(label.toUpperCase(), x + 16, y + 2);
  return y + 38;
}

// ---------------------------------------------------------------------------
// Ảnh 1: Quẻ Lộc Kiều (thơ Kiều, nguồn đối chiếu ngắn gọn, luận giải, lời khuyên)
// ---------------------------------------------------------------------------

export function drawFortuneImage1(
  ctx: CanvasRenderingContext2D,
  fortune: Fortune,
  options?: ExportOptions,
): DrawResult {
  validateFortuneForExport(fortune);
  const fonts = getResolvedFonts();
  const warnings: string[] = [];
  let overflow = false;
  const M = 96;
  const contentW = EXPORT_WIDTH - M * 2;
  const cx = EXPORT_WIDTH / 2;

  drawHeritageFrame(ctx);

  const cleanName = options?.displayName?.trim();
  const subtitle = cleanName ? `Dành tặng ${cleanName}` : undefined;
  let y = drawHeader(ctx, fonts, "Lộc Kiều", subtitle);

  // Chip lĩnh vực
  const chipText = CATEGORY_LABELS[fortune.category];
  setFont(ctx, 600, 22, fonts.body);
  const chipW = Math.min(contentW, ctx.measureText(chipText).width + 44);
  const chipX = (EXPORT_WIDTH - chipW) / 2;
  roundRect(ctx, chipX, y, chipW, 42, 21);
  ctx.fillStyle = COLORS.redSoft;
  ctx.fill();
  ctx.strokeStyle = COLORS.redBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = COLORS.redDark;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(chipText, cx, y + 22);
  y += 42 + 18;

  // Tiêu đề quẻ
  const titleSize = fitFontSize(ctx, fortune.title, contentW, 42, 28, 700, fonts.display);
  setFont(ctx, 700, titleSize, fonts.display);
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const titleLines = wrapText(ctx, fortune.title, contentW);
  titleLines.forEach((line, i) => ctx.fillText(line, cx, y + i * titleSize * 1.24));
  y += titleLines.length * titleSize * 1.24 + 16;

  // Khung thơ Lục Bát trang trọng
  const poemPadX = 32;
  const poemMaxW = contentW - poemPadX * 2;
  const line0Size = fitFontSize(ctx, fortune.poem[0], poemMaxW, 34, 22, "italic 400", fonts.serif);
  const line1Size = fitFontSize(ctx, fortune.poem[1], poemMaxW, 34, 22, "italic 400", fonts.serif);
  const poemSize = Math.min(line0Size, line1Size);
  const poemLineH = poemSize * 1.48;
  const poemBoxH = Math.round(poemLineH * 2 + 40);

  roundRect(ctx, M, y, contentW, poemBoxH, 12);
  ctx.fillStyle = COLORS.redSoft;
  ctx.fill();

  // Viền trên & dưới trang trọng
  ctx.strokeStyle = COLORS.redBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(M + 20, y);
  ctx.lineTo(M + contentW - 20, y);
  ctx.moveTo(M + 20, y + poemBoxH);
  ctx.lineTo(M + contentW - 20, y + poemBoxH);
  ctx.stroke();

  // Nhấn đỏ bên trái-phải khung thơ
  ctx.fillStyle = COLORS.red;
  ctx.fillRect(M, y + 18, 4, poemBoxH - 36);
  ctx.fillRect(M + contentW - 4, y + 18, 4, poemBoxH - 36);

  setFont(ctx, "italic 400", poemSize, fonts.serif);
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  fortune.poem.forEach((line, idx) => {
    ctx.fillText(line, cx, y + 22 + idx * poemLineH);
    if (poemSize <= 22 && ctx.measureText(line).width > poemMaxW) {
      overflow = true;
      warnings.push(`Câu thơ vượt chiều rộng tối thiểu: "${line.slice(0, 24)}..."`);
    }
  });
  y += poemBoxH + 26;

  // Phân chia không gian linh hoạt cho Luận giải & Lời khuyên (không cắt nội dung)
  const footerTop = EXPORT_HEIGHT - 140;
  const remaining = Math.max(220, footerTop - y);
  const headingAllowance = 38 * 2 + 24;
  const bodyBudget = Math.max(140, remaining - headingAllowance);
  const explBoxH = Math.floor(bodyBudget * 0.44);
  const advBoxH = bodyBudget - explBoxH;

  // Luận giải
  y = drawSectionHeading(ctx, fonts, "Luận giải", M, y);
  ctx.fillStyle = COLORS.ink;
  const expl = drawWrappedBox(
    ctx,
    fortune.explanation,
    { x: M, y, w: contentW, h: explBoxH },
    26,
    18,
    400,
    fonts.body,
    1.54,
    "left",
  );
  if (expl.overflow) {
    overflow = true;
    warnings.push(`Luận giải vượt khung ${explBoxH}px ở cỡ chữ tối thiểu.`);
  }
  y += expl.height + 22;

  // Lời khuyên
  const remainingForAdv = Math.max(100, footerTop - y - 38);
  y = drawSectionHeading(ctx, fonts, "Lời khuyên", M, y);
  ctx.fillStyle = COLORS.ink;
  const adv = drawWrappedBox(
    ctx,
    fortune.advice,
    { x: M, y, w: contentW, h: Math.max(advBoxH, remainingForAdv) },
    26,
    18,
    400,
    fonts.body,
    1.54,
    "left",
  );
  if (adv.overflow) {
    overflow = true;
    warnings.push(`Lời khuyên vượt khung ở cỡ chữ tối thiểu.`);
  }

  drawFooter(ctx, fonts);
  return { overflow, warnings };
}

// ---------------------------------------------------------------------------
// Ảnh 2: Chữ Tặng (Đại tự) & Câu Đối Hán Việt
// Vế trên ở PHẢI, vế dưới ở TRÁI theo chuẩn truyền thống.
// ---------------------------------------------------------------------------

function drawCoupletScroll(
  ctx: CanvasRenderingContext2D,
  fonts: ResolvedFonts,
  text: string,
  xCenter: number,
  yTop: number,
  scrollW: number,
  hanSize: number,
  charGap: number,
): number {
  const chars = Array.from(text.replace(/\s+/g, ""));
  const padY = 20;
  const contentH = chars.length * hanSize + Math.max(0, chars.length - 1) * charGap;
  const scrollH = contentH + padY * 2;
  const xLeft = xCenter - scrollW / 2;

  // Nền liễn đối
  roundRect(ctx, xLeft, yTop, scrollW, scrollH, 8);
  ctx.fillStyle = COLORS.redSoft;
  ctx.fill();
  ctx.strokeStyle = COLORS.redBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Trục liễn đỏ trên và dưới
  ctx.fillStyle = COLORS.red;
  roundRect(ctx, xLeft - 8, yTop - 5, scrollW + 16, 10, 5);
  ctx.fill();
  roundRect(ctx, xLeft - 8, yTop + scrollH - 5, scrollW + 16, 10, 5);
  ctx.fill();

  // Viền chỉ mảnh bên trong
  ctx.strokeStyle = "rgba(165, 29, 53, 0.22)";
  ctx.lineWidth = 1;
  ctx.strokeRect(xLeft + 8, yTop + 12, scrollW - 16, scrollH - 24);

  // Chữ Hán viết dọc
  setFont(ctx, 700, hanSize, fonts.han);
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  chars.forEach((ch, idx) => {
    const cy = yTop + padY + idx * (hanSize + charGap) + hanSize / 2;
    ctx.fillText(ch, xCenter, cy);
  });

  return scrollH;
}

export function drawFortuneImage2(
  ctx: CanvasRenderingContext2D,
  fortune: Fortune,
  options?: ExportOptions,
): DrawResult {
  validateFortuneForExport(fortune);
  const fonts = getResolvedFonts();
  const warnings: string[] = [];
  let overflow = false;
  const M = 96;
  const contentW = EXPORT_WIDTH - M * 2;
  const cx = EXPORT_WIDTH / 2;

  drawHeritageFrame(ctx);

  const cleanName = options?.displayName?.trim();
  const subtitle = cleanName ? `Dành tặng ${cleanName}` : undefined;
  let y = drawHeader(ctx, fonts, "Chữ Tặng & Câu Đối", subtitle);

  // Ô vuông Đại tự (chữ tặng) trang trọng
  const plaqueSize = 166;
  const plaqueX = cx - plaqueSize / 2;
  const plaqueY = y;

  // Khung ngoài mảnh
  roundRect(ctx, plaqueX - 7, plaqueY - 7, plaqueSize + 14, plaqueSize + 14, 12);
  ctx.strokeStyle = COLORS.redBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Ô nền đỏ nhạt + viền đỏ son
  roundRect(ctx, plaqueX, plaqueY, plaqueSize, plaqueSize, 8);
  ctx.fillStyle = COLORS.redSoft;
  ctx.fill();
  ctx.strokeStyle = COLORS.red;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Chữ Hán Đại tự căn giữa chuẩn
  setFont(ctx, 700, 112, fonts.han);
  ctx.fillStyle = COLORS.red;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(fortune.luckyCharacter.han, cx, plaqueY + plaqueSize / 2 + 4);

  // Ấn triện đỏ nhỏ góc dưới phải của ô đại tự
  const sealSize = 26;
  const sealX = plaqueX + plaqueSize - sealSize - 8;
  const sealY = plaqueY + plaqueSize - sealSize - 8;
  roundRect(ctx, sealX, sealY, sealSize, sealSize, 4);
  ctx.fillStyle = COLORS.red;
  ctx.fill();
  setFont(ctx, 700, 11, fonts.body);
  ctx.fillStyle = COLORS.white;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("LỘC", sealX + sealSize / 2, sealY + sealSize / 2 + 1);

  y = plaqueY + plaqueSize + 16;

  // Phiên âm Hán Việt & Dịch nghĩa chữ tặng
  setFont(ctx, 700, 30, fonts.display);
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(fortune.luckyCharacter.hanViet, cx, y);
  y += 36;

  setFont(ctx, 400, 21, fonts.body);
  ctx.fillStyle = COLORS.inkSecondary;
  const meaningLines = wrapText(ctx, fortune.luckyCharacter.meaning, contentW - 60);
  meaningLines.forEach((line, i) => ctx.fillText(line, cx, y + i * 28));
  y += meaningLines.length * 28 + 14;

  // Đường phân tách
  drawDiamondDivider(ctx, cx, y, 220, COLORS.redBorder);
  y += 18;

  // Hai vế câu đối: Vế dưới bên TRÁI, Vế trên bên PHẢI
  const colW = 360;
  const leftX = M + colW / 2 + 20;
  const rightX = EXPORT_WIDTH - M - colW / 2 - 20;

  setFont(ctx, 700, 19, fonts.body);
  ctx.fillStyle = COLORS.red;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("VẾ DƯỚI", leftX, y);
  ctx.fillText("VẾ TRÊN", rightX, y);
  const coupletTop = y + 30;

  // Điều chỉnh cỡ chữ Hán linh hoạt theo độ dài vế câu đối để giữ khoảng thở rộng trước footer
  const maxChars = Math.max(
    Array.from(fortune.couplet.lowerHan.replace(/\s+/g, "")).length,
    Array.from(fortune.couplet.upperHan.replace(/\s+/g, "")).length,
  );
  const hanFont = maxChars > 7 ? 38 : 44;
  const charGap = maxChars > 7 ? 5 : 6;
  const scrollW = 104;

  const leftH = drawCoupletScroll(ctx, fonts, fortune.couplet.lowerHan, leftX, coupletTop, scrollW, hanFont, charGap);
  const rightH = drawCoupletScroll(ctx, fonts, fortune.couplet.upperHan, rightX, coupletTop, scrollW, hanFont, charGap);
  const below = coupletTop + Math.max(leftH, rightH) + 18;

  const drawColumnNote = (xCenter: number, hanViet: string, meaning: string): number => {
    let ny = below;
    setFont(ctx, "italic 600", 21, fonts.serif);
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const hvLines = wrapText(ctx, hanViet, colW);
    hvLines.forEach((line, i) => ctx.fillText(line, xCenter, ny + i * 28));
    ny += hvLines.length * 28 + 6;

    setFont(ctx, 400, 19, fonts.body);
    ctx.fillStyle = COLORS.inkSecondary;
    const mLines = wrapText(ctx, meaning, colW);
    mLines.forEach((line, i) => ctx.fillText(line, xCenter, ny + i * 25));
    ny += mLines.length * 25;
    return ny;
  };

  const endLeft = drawColumnNote(leftX, fortune.couplet.lowerHanViet, fortune.couplet.lowerMeaning);
  const endRight = drawColumnNote(rightX, fortune.couplet.upperHanViet, fortune.couplet.upperMeaning);
  y = Math.max(endLeft, endRight);

  if (y > EXPORT_HEIGHT - 124) {
    overflow = true;
    warnings.push("Nội dung câu đối chạm vùng an toàn gần chân trang.");
  }

  drawFooter(ctx, fonts);
  return { overflow, warnings };
}

// ---------------------------------------------------------------------------
// Export API (browser)
// ---------------------------------------------------------------------------

export interface ExportResult {
  blob: Blob;
  filename: string;
  width: number;
  height: number;
  overflow: boolean;
  warnings: string[];
  fontsLoaded: string[];
  fontsMissing: string[];
}

export function fortuneFilename(fortune: Fortune, which: 1 | 2): string {
  const safeId = fortune.id.replace(/[^A-Za-z0-9_-]/g, "_");
  return which === 1 ? `loc-kieu-${safeId}.png` : `cau-doi-${safeId}.png`;
}

export async function exportFortunePNG(
  fortune: Fortune,
  which: 1 | 2,
  options?: ExportOptions,
): Promise<ExportResult> {
  validateFortuneForExport(fortune);
  if (typeof document === "undefined") {
    throw new Error("exportFortunePNG chỉ chạy trên trình duyệt (cần canvas DOM).");
  }
  const sampleHan = `${fortune.luckyCharacter.han}${fortune.couplet.upperHan}${fortune.couplet.lowerHan}`;
  const fonts = await ensureFontsLoaded(sampleHan);
  const canvas = document.createElement("canvas");
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Không tạo được 2D canvas context.");
  const drawn = which === 1 ? drawFortuneImage1(ctx, fortune, options) : drawFortuneImage2(ctx, fortune, options);
  const warnings = [...drawn.warnings];
  if (fonts.missing.length > 0) {
    warnings.push(`Một số font chưa tải kịp: ${fonts.missing.join(", ")} (đã dùng font dự phòng).`);
  }
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("canvas.toBlob trả về null."))),
      "image/png",
    );
  });
  return {
    blob,
    filename: fortuneFilename(fortune, which),
    width: EXPORT_WIDTH,
    height: EXPORT_HEIGHT,
    overflow: drawn.overflow,
    warnings,
    fontsLoaded: fonts.loaded,
    fontsMissing: fonts.missing,
  };
}

export async function exportBothFortunePNGs(
  fortune: Fortune,
  options?: ExportOptions,
): Promise<[ExportResult, ExportResult]> {
  validateFortuneForExport(fortune);
  const first = await exportFortunePNG(fortune, 1, options);
  const second = await exportFortunePNG(fortune, 2, options);
  return [first, second];
}

export function downloadPNG(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

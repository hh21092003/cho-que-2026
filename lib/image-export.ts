/**
 * lib/image-export.ts — Export 2 PNG 1080x1350 cho Loc Kieu.
 * Owner: M4 - Camera, Image Export, Mobile Compatibility.
 *
 * Contract (Master Plan v1.0): nhan dung object fortune theo contract
 * fortunes.json, validate reviewed === true truoc khi export.
 * Anh 1: tho, nguon, luan giai. Anh 2: chu tang, cau doi, phien am,
 * dich nghia; ve tren o phai, ve duoi o trai (loi viet cau doi truyen thong).
 * Ten file: loc-kieu-ID.png / cau-doi-ID.png.
 * Font phai load xong truoc khi ve (bao gom Noto Serif CJK TC cho chu Han),
 * khong cat chu: text duoc wrap + tu giam co chu, bao cao overflow thay vi cat.
 *
 * Khong phu thuoc DOM ngoai canvas + document.fonts; cac ham draw* nhan
 * CanvasRenderingContext2D nen test duoc bang node-canvas.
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

export const EXPORT_WIDTH = 1080;
export const EXPORT_HEIGHT = 1350;

export const COLORS = {
  red: "#A51D35",
  redDark: "#7E1428",
  blue: "#173F89",
  ivory: "#F8F5EE",
  border: "#E8E2D7",
  ink: "#20232B",
  muted: "#5C5F6B",
  white: "#FFFFFF",
} as const;

export const CATEGORY_LABELS: Record<FortuneCategory, string> = {
  EDU: "Hoc hanh - Thi cu",
  LOV: "Tinh duyen",
  CAR: "Cong danh - Su nghiep",
  WEA: "Tai loc - Kinh doanh",
  PEA: "Gia dao - Binh an",
  FUT: "Dinh huong tuong lai",
};

const FONT_SERIF = '"Noto Serif", Georgia, serif';
const FONT_DISPLAY = '"Noto Serif Display", "Noto Serif", Georgia, serif';
const FONT_BODY = '"Be Vietnam Pro", "Noto Serif", Georgia, serif';
const FONT_HAN = '"Noto Serif CJK TC", "Noto Serif", serif';

export class FortuneNotReviewedError extends Error {
  constructor(id: string) {
    super(`Que ${id} chua duoc kiem dinh (reviewed !== true), khong export.`);
    this.name = "FortuneNotReviewedError";
  }
}

/** Validate dung contract Master Plan; throw neu thieu truong hoac chua duyet. */
export function validateFortuneForExport(fortune: Fortune): void {
  if (!fortune || typeof fortune !== "object") {
    throw new Error("Fortune khong hop le: doi tuong rong.");
  }
  if (fortune.reviewed !== true) {
    throw new FortuneNotReviewedError(fortune.id || "(khong ro id)");
  }
  const missing: string[] = [];
  if (!fortune.id) missing.push("id");
  if (!fortune.category) missing.push("category");
  if (!fortune.title) missing.push("title");
  if (!Array.isArray(fortune.poem) || fortune.poem.length !== 2 || !fortune.poem[0] || !fortune.poem[1]) {
    missing.push("poem (can dung 2 cau)");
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
    throw new Error(`Fortune ${fortune.id || "(khong ro id)"} thieu truong: ${missing.join(", ")}.`);
  }
}

export interface FontLoadResult {
  loaded: string[];
  missing: string[];
}

/**
 * Cho font load xong truoc khi ve. Goi document.fonts.load cho tung
 * family/weight thuc su dung, kem chu Han mau de buoc nap font CJK,
 * roi cho document.fonts.ready. Timeout moi font 8s: het timeout thi ghi
 * vao `missing` chu khong treo export; caller quyet dinh dua tren warnings.
 * Chay ngoai trinh duyet (VD test Node): tra ve rong, khong throw.
 */
export async function ensureFontsLoaded(): Promise<FontLoadResult> {
  const result: FontLoadResult = { loaded: [], missing: [] };
  if (typeof document === "undefined" || !document.fonts) return result;
  const requests: Array<{ key: string; spec: string; sample: string }> = [
    { key: 'Noto Serif Display 700', spec: '700 64px "Noto Serif Display"', sample: "Loc Kieu" },
    { key: 'Noto Serif 700', spec: '700 44px "Noto Serif"', sample: "Que" },
    { key: 'Noto Serif 400', spec: '400 32px "Noto Serif"', sample: "Tho" },
    { key: 'Noto Serif 400 italic', spec: 'italic 400 40px "Noto Serif"', sample: "Tho" },
    { key: 'Be Vietnam Pro 400', spec: '400 30px "Be Vietnam Pro"', sample: "Luan giai" },
    { key: 'Be Vietnam Pro 600', spec: '600 30px "Be Vietnam Pro"', sample: "Luan giai" },
    { key: 'Noto Serif CJK TC 700', spec: '700 120px "Noto Serif CJK TC"', sample: "福祿壽" },
    { key: 'Noto Serif CJK TC 600', spec: '600 64px "Noto Serif CJK TC"', sample: "福祿壽" },
  ];
  const timeout = (ms: number) =>
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));
  for (const req of requests) {
    try {
      await Promise.race([document.fonts.load(req.spec, req.sample), timeout(8000)]);
      const ok = document.fonts.check(req.spec, req.sample);
      if (ok) result.loaded.push(req.key);
      else result.missing.push(req.key);
    } catch {
      result.missing.push(req.key);
    }
  }
  try {
    await Promise.race([document.fonts.ready, timeout(3000)]);
  } catch {
    /* ready timeout: van ve tiep, font nao load duoc thi dung */
  }
  return result;
}

// ---------------------------------------------------------------------------
// Text helpers: wrap + fit, khong bao gio cat chu am tham.
// ---------------------------------------------------------------------------

/** Chia text thanh cac dong vua maxWidth. Tach theo tu; tu qua dai thi tach theo ky tu. */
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
      // Tu don van dai hon maxWidth: tach theo ky tu.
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

/** Giam co chu tu startSize xuong minSize cho den khi text vua maxWidth. Tra ve co chu dung duoc. */
export function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight: number,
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

function setFont(ctx: CanvasRenderingContext2D, weight: number, size: number, family: string): void {
  ctx.font = `${weight} ${size}px ${family}`;
}

export interface DrawResult {
  /** true neu noi dung khong vua khung du co chu toi thieu (khong cat, chi bao cao). */
  overflow: boolean;
  warnings: string[];
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Ve text da wrap trong box; tu giam co chu neu vuot chieu cao. Khong ve ra ngoai box. */
function drawWrappedBox(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: Box,
  startSize: number,
  minSize: number,
  weight: number,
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
    size -= 2;
  }
  setFont(ctx, weight, size, family);
  lines = wrapText(ctx, text, box.w);
  const totalHeight = lines.length * size * lineHeight;
  const overflow = totalHeight > box.h;
  // Chi ve so dong vua box; neu tran thi bao cao, khong ve chu cat do.
  const maxLines = Math.floor(box.h / (size * lineHeight));
  const visible = overflow ? lines.slice(0, Math.max(0, maxLines)) : lines;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  visible.forEach((line, i) => {
    ctx.fillText(line, box.x, box.y + i * size * lineHeight);
  });
  return { height: totalHeight, overflow, fontSize: size };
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

// ---------------------------------------------------------------------------
// Khung chung
// ---------------------------------------------------------------------------

function drawFrame(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = COLORS.ivory;
  ctx.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
  // Vien doi do.
  ctx.strokeStyle = COLORS.red;
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, EXPORT_WIDTH - 72, EXPORT_HEIGHT - 72);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, EXPORT_WIDTH - 96, EXPORT_HEIGHT - 96);
  // Dai do tren - duoi.
  ctx.fillStyle = COLORS.red;
  ctx.fillRect(48, 48, EXPORT_WIDTH - 96, 10);
  ctx.fillRect(48, EXPORT_HEIGHT - 58, EXPORT_WIDTH - 96, 10);
}

function drawHeader(ctx: CanvasRenderingContext2D, eyebrow: string, title: string): number {
  const cx = EXPORT_WIDTH / 2;
  let y = 92;
  setFont(ctx, 600, 26, FONT_BODY);
  ctx.fillStyle = COLORS.red;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(eyebrow, cx, y);
  y += 44;
  const size = fitFontSize(ctx, title, EXPORT_WIDTH - 160, 72, 48, 700, FONT_DISPLAY);
  setFont(ctx, 700, size, FONT_DISPLAY);
  ctx.fillStyle = COLORS.redDark;
  ctx.fillText(title, cx, y);
  y += size + 20;
  // Gach trang tri (ha thap hon chan chu co dau xuong nhu g, y de khong cat ngang).
  const lineW = 120;
  ctx.strokeStyle = COLORS.red;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - lineW - 16, y + 16);
  ctx.lineTo(cx - 16, y + 16);
  ctx.moveTo(cx + 16, y + 16);
  ctx.lineTo(cx + lineW + 16, y + 16);
  ctx.stroke();
  ctx.fillStyle = COLORS.red;
  ctx.beginPath();
  ctx.arc(cx, y + 16, 5, 0, Math.PI * 2);
  ctx.fill();
  return y + 38;
}

function drawFooter(ctx: CanvasRenderingContext2D): void {
  const cx = EXPORT_WIDTH / 2;
  setFont(ctx, 400, 22, FONT_BODY);
  ctx.fillStyle = COLORS.muted;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("Thang Long Heritage AI  -  CHO QUE 2026", cx, EXPORT_HEIGHT - 128);
  setFont(ctx, 400, 20, FONT_BODY);
  ctx.fillText("Noi dung chi mang tinh tham khao.", cx, EXPORT_HEIGHT - 98);
}

function drawSectionLabel(ctx: CanvasRenderingContext2D, label: string, x: number, y: number): number {
  setFont(ctx, 600, 28, FONT_BODY);
  ctx.fillStyle = COLORS.red;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(label, x, y);
  return y + 40;
}

// ---------------------------------------------------------------------------
// Anh 1: tho, nguon, luan giai
// ---------------------------------------------------------------------------

export function drawFortuneImage1(ctx: CanvasRenderingContext2D, fortune: Fortune): DrawResult {
  validateFortuneForExport(fortune);
  const warnings: string[] = [];
  let overflow = false;
  const M = 96; // margin trong
  const contentW = EXPORT_WIDTH - M * 2;

  drawFrame(ctx);
  let y = drawHeader(ctx, "C H O  Q U E  2 0 2 6", "Loc Kieu");

  // Chip linh vuc.
  const chipText = CATEGORY_LABELS[fortune.category];
  setFont(ctx, 600, 26, FONT_BODY);
  const chipW = ctx.measureText(chipText).width + 48;
  const chipX = (EXPORT_WIDTH - chipW) / 2;
  roundRect(ctx, chipX, y, chipW, 48, 24);
  ctx.fillStyle = "#FBEEEE";
  ctx.fill();
  ctx.strokeStyle = COLORS.red;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = COLORS.red;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(chipText, EXPORT_WIDTH / 2, y + 25);
  y += 48 + 20;

  // Tieu de que.
  const titleSize = fitFontSize(ctx, fortune.title, contentW, 46, 30, 700, FONT_DISPLAY);
  setFont(ctx, 700, titleSize, FONT_DISPLAY);
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const titleLines = wrapText(ctx, fortune.title, contentW);
  titleLines.forEach((line, i) => ctx.fillText(line, EXPORT_WIDTH / 2, y + i * titleSize * 1.25));
  y += titleLines.length * titleSize * 1.25 + 12;

  // Tho: 2 cau, moi cau mot dong, co chu tu vua.
  for (const line of fortune.poem) {
    const size = fitFontSize(ctx, line, contentW, 40, 20, 400, FONT_SERIF);
    setFont(ctx, 400, size, FONT_SERIF);
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = "center";
    ctx.fillText(line, EXPORT_WIDTH / 2, y);
    if (size <= 20 && ctx.measureText(line).width > contentW) {
      overflow = true;
      warnings.push(`Cau tho vuot chieu rong o co chu toi thieu: "${line.slice(0, 24)}..."`);
    }
    y += size * 1.45;
  }
  y += 8;

  // Nguon.
  setFont(ctx, 400, 22, FONT_BODY);
  ctx.fillStyle = COLORS.muted;
  ctx.textAlign = "center";
  const sourceText = `Nguon: ${fortune.source.edition} - ${fortune.source.lines}`;
  const sourceLines = wrapText(ctx, sourceText, contentW);
  sourceLines.forEach((line, i) => ctx.fillText(line, EXPORT_WIDTH / 2, y + i * 30));
  y += sourceLines.length * 30 + 8;
  if (fortune.source.url) {
    setFont(ctx, 400, 20, FONT_BODY);
    const urlLines = wrapText(ctx, fortune.source.url, contentW);
    urlLines.forEach((line, i) => ctx.fillText(line, EXPORT_WIDTH / 2, y + i * 28));
    y += urlLines.length * 28 + 4;
  }

  // Duong ke ngan.
  y += 8;
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(M + 120, y);
  ctx.lineTo(EXPORT_WIDTH - M - 120, y);
  ctx.stroke();
  y += 24;

  // Luan giai + loi khuyen chia nhau toan bo chieu cao con lai truoc footer,
  // thay vi khung cung 300px: du lieu dung contract (60/80 tu) luon vua.
  const footerTop = EXPORT_HEIGHT - 150;
  const remaining = Math.max(200, footerTop - y);
  const explBoxH = Math.floor((remaining - 100) * 0.45);
  const advBoxH = remaining - 100 - explBoxH;

  // Luan giai.
  y = drawSectionLabel(ctx, "Luan giai", M, y);
  ctx.fillStyle = COLORS.ink;
  const expl = drawWrappedBox(
    ctx, fortune.explanation,
    { x: M, y, w: contentW, h: explBoxH },
    30, 20, 400, FONT_BODY, 1.5, "left",
  );
  if (expl.overflow) {
    overflow = true;
    warnings.push(`Luan giai vuot khung ${explBoxH}px o co chu toi thieu 20px.`);
  }
  y += expl.height + 20;

  // Loi khuyen.
  y = drawSectionLabel(ctx, "Loi khuyen", M, y);
  ctx.fillStyle = COLORS.ink;
  const adv = drawWrappedBox(
    ctx, fortune.advice,
    { x: M, y, w: contentW, h: advBoxH },
    30, 20, 400, FONT_BODY, 1.5, "left",
  );
  if (adv.overflow) {
    overflow = true;
    warnings.push(`Loi khuyen vuot khung ${advBoxH}px o co chu toi thieu 20px.`);
  }

  drawFooter(ctx);
  return { overflow, warnings };
}

// ---------------------------------------------------------------------------
// Anh 2: chu tang, cau doi, phien am, dich nghia
// Ve tren o PHAI, ve duoi o TRAI (loi viet cau doi truyen thong).
// ---------------------------------------------------------------------------

/** Ve mot cau doi doc tu tren xuong duoi; tra ve chieu cao da dung. */
function drawVerticalHan(
  ctx: CanvasRenderingContext2D,
  text: string,
  xCenter: number,
  yTop: number,
  fontSize: number,
  gap: number,
): number {
  const chars = Array.from(text.replace(/\s+/g, ""));
  setFont(ctx, 700, fontSize, FONT_HAN);
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  chars.forEach((ch, i) => {
    ctx.fillText(ch, xCenter, yTop + i * (fontSize + gap));
  });
  return chars.length * (fontSize + gap);
}

export function drawFortuneImage2(ctx: CanvasRenderingContext2D, fortune: Fortune): DrawResult {
  validateFortuneForExport(fortune);
  const warnings: string[] = [];
  let overflow = false;
  const M = 96;
  const contentW = EXPORT_WIDTH - M * 2;

  drawFrame(ctx);
  let y = drawHeader(ctx, "C H O  Q U E  2 0 2 6", "Chu Tang & Cau Doi");

  // Chu tang: chu Han lon, am Han Viet, dich nghia.
  const hanSize = 140;
  setFont(ctx, 700, hanSize, FONT_HAN);
  ctx.fillStyle = COLORS.red;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(fortune.luckyCharacter.han, EXPORT_WIDTH / 2, y);
  // Chu Han CJK co phan chan chu vuot khoi em-box: chua khoang cach lon
  // truoc dong am Han Viet de khong chong len net chu.
  y += hanSize + 36;
  setFont(ctx, 600, 32, FONT_SERIF);
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(fortune.luckyCharacter.hanViet, EXPORT_WIDTH / 2, y);
  y += 44;
  setFont(ctx, 400, 26, FONT_BODY);
  ctx.fillStyle = COLORS.muted;
  const meaningLines = wrapText(ctx, fortune.luckyCharacter.meaning, contentW);
  meaningLines.forEach((line, i) => ctx.fillText(line, EXPORT_WIDTH / 2, y + i * 38));
  y += meaningLines.length * 38 + 12;

  // Duong ke.
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(M + 120, y);
  ctx.lineTo(EXPORT_WIDTH - M - 120, y);
  ctx.stroke();
  y += 24;

  // Nhan ve tren / ve duoi.
  const colW = 300;
  const leftX = M + colW / 2; // ve duoi o TRAI
  const rightX = EXPORT_WIDTH - M - colW / 2; // ve tren o PHAI
  setFont(ctx, 600, 24, FONT_BODY);
  ctx.fillStyle = COLORS.red;
  ctx.textAlign = "center";
  ctx.fillText("Ve duoi", leftX, y);
  ctx.fillText("Ve tren", rightX, y);
  const coupletTop = y + 36;

  // Chu Han doc.
  const hanFont = 52;
  const leftH = drawVerticalHan(ctx, fortune.couplet.lowerHan, leftX, coupletTop, hanFont, 8);
  const rightH = drawVerticalHan(ctx, fortune.couplet.upperHan, rightX, coupletTop, hanFont, 8);
  const coupletH = Math.max(leftH, rightH);
  let below = coupletTop + coupletH + 16;

  // Phien am + dich nghia duoi moi ve.
  const note = (xCenter: number, hanViet: string, meaning: string): number => {
    let ny = below;
    setFont(ctx, 600, 24, FONT_SERIF);
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = "center";
    const hvLines = wrapText(ctx, hanViet, colW);
    hvLines.forEach((line, i) => ctx.fillText(line, xCenter, ny + i * 34));
    ny += hvLines.length * 34 + 6;
    setFont(ctx, 400, 22, FONT_BODY);
    ctx.fillStyle = COLORS.muted;
    const mLines = wrapText(ctx, meaning, colW);
    mLines.forEach((line, i) => ctx.fillText(line, xCenter, ny + i * 32));
    ny += mLines.length * 32;
    return ny;
  };
  const endLeft = note(leftX, fortune.couplet.lowerHanViet, fortune.couplet.lowerMeaning);
  const endRight = note(rightX, fortune.couplet.upperHanViet, fortune.couplet.upperMeaning);
  y = Math.max(endLeft, endRight) + 16;

  if (y > EXPORT_HEIGHT - 150) {
    overflow = true;
    warnings.push("Noi dung cau doi vuot vung an toan (gan footer).");
  }

  // Ghi chu nguon cau doi.
  setFont(ctx, 400, 22, FONT_BODY);
  ctx.fillStyle = COLORS.muted;
  ctx.textAlign = "center";
  const attr = `Cau doi: ${fortune.couplet.attribution}`;
  const attrLines = wrapText(ctx, attr, contentW);
  attrLines.forEach((line, i) => ctx.fillText(line, EXPORT_WIDTH / 2, y + i * 30));

  drawFooter(ctx);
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
  /** true neu co noi dung khong vua khung du co chu toi thieu. */
  overflow: boolean;
  warnings: string[];
  fontsLoaded: string[];
  fontsMissing: string[];
}

export function fortuneFilename(fortune: Fortune, which: 1 | 2): string {
  const safeId = fortune.id.replace(/[^A-Za-z0-9_-]/g, "_");
  return which === 1 ? `loc-kieu-${safeId}.png` : `cau-doi-${safeId}.png`;
}

export async function exportFortunePNG(fortune: Fortune, which: 1 | 2): Promise<ExportResult> {
  validateFortuneForExport(fortune);
  if (typeof document === "undefined") {
    throw new Error("exportFortunePNG chi chay tren trinh duyet (can canvas DOM).");
  }
  const fonts = await ensureFontsLoaded();
  const canvas = document.createElement("canvas");
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Khong tao duoc 2D canvas context.");
  const drawn = which === 1 ? drawFortuneImage1(ctx, fortune) : drawFortuneImage2(ctx, fortune);
  const warnings = [...drawn.warnings];
  if (fonts.missing.length > 0) {
    warnings.push(`Font chua load duoc: ${fonts.missing.join(", ")} (dung font fallback).`);
  }
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("canvas.toBlob tra ve null."))),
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

/** Export ca 2 anh; throw ngay neu que chua duyet (khong export nua voi). */
export async function exportBothFortunePNGs(fortune: Fortune): Promise<[ExportResult, ExportResult]> {
  validateFortuneForExport(fortune);
  const first = await exportFortunePNG(fortune, 1);
  const second = await exportFortunePNG(fortune, 2);
  return [first, second];
}

/** Tai file PNG ve may nguoi dung. */
export function downloadPNG(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Revoke tre mot nhip de trinh duyet kip doc blob.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

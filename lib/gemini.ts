/**
 * lib/gemini.ts — AI Engine Viet Phuc (M6, dua tren gemini.ts cua Gemini G03).
 *
 * SDK: @google/genai (khong dung REST thu cong). Model mac dinh
 * gemini-2.5-flash-image (ChatGPT chot MASTER STATUS v2).
 * Key/model chi doc tu env server, khong hardcode.
 *
 * Cac sua chua bat buoc theo yeu cau ChatGPT (MASTER STATUS v2):
 * (1) AbortController: abortSignal DUOC TRUYEN vao config cua generateContent
 *     (ban G03 tao controller + timer nhung khong truyen signal).
 * (2) Anh dau vao duoc nen xuong toi da 2 MB truoc khi gui (sharp).
 * (3) Anh tra ve duoc nen de JSON payload (base64) DUOI 4.5 MB (gioi han
 *     response Vercel): muc tieu base64 <= 4_000_000 ky tu.
 * (4) Anh tham chieu THAT (bytes that tu referenceImages trong costumes.json,
 *     da kiem tra quyen) duoc truyen kem vao API. Route nap file tu
 *     public/costumes/ va truyen qua referenceImageBase64.
 * (5) Retry CHI loi tam thoi (429/quota, 5xx). KHONG retry khi timeout/abort
 *     (ton chi phi), KHONG retry loi 4xx khac hay khi model khong tra anh.
 *     Tong ngan sach thoi gian 55s (route maxDuration 60s): timeout moi
 *     attempt 25s, toi da 1 retry, chi retry khi con du thoi gian.
 * (6) KHONG tra loi upstream tho ra UI, KHONG log anh/secret. Moi loi tra ve
 *     chi co code + thong diep chung chung; log chi ghi code/status.
 */

import { GoogleGenAI, HarmBlockThreshold, HarmCategory } from "@google/genai";
import sharp from "sharp";

export class GeminiApiError extends Error {
  readonly code: string;
  readonly status?: number;

  constructor(code: string, message: string, status?: number) {
    super(message);
    this.name = "GeminiApiError";
    this.code = code;
    this.status = status;
  }
}

export interface GeneratePortraitInput {
  /** Anh chan dung goc, base64 KHONG kem prefix data:. */
  imageBase64: string;
  mimeType: string;
  /** Prompt day du da duoc route xay dung tu costumes.json (M6). */
  prompt: string;
  /** Prompt du phong (chinh sua truc tiep 1 anh nguoi dung) neu model lap lai anh flat-lay. */
  fallbackSingleImagePrompt?: string;
  apiKey: string;
  model: string;
  /** Anh tham chieu flat-lay trang phuc nen trang (public/costumes/), neu co. */
  referenceImageBase64?: string;
  referenceMimeType?: string;
}

export interface GeneratePortraitResult {
  /** Data URL day du (data:<mime>;base64,...) cua anh AI tra ve. */
  imageDataUrl: string;
  mimeType: string;
}

const DEFAULT_MODEL = "gemini-2.5-flash-image";
const ATTEMPT_TIMEOUT_MS = 25_000;
const TOTAL_BUDGET_MS = 55_000;
const MAX_INPUT_BYTES = 2 * 1024 * 1024; // (2) anh dau vao toi da 2 MB
const MAX_OUTPUT_BASE64_CHARS = 4_000_000; // (3) duoi 4.5 MB, de bien an toan

/** (2) Chuan hoa huong EXIF + nen anh dau vao xuong <= 2 MB (JPEG). */
export async function compressInputImage(
  buffer: Buffer,
  mimeType: string
): Promise<{ base64: string; mimeType: string }> {
  try {
    const normalized = await sharp(buffer)
      .rotate()
      .resize({ width: 1280, height: 1600, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 88 })
      .toBuffer();
    if (normalized.length <= MAX_INPUT_BYTES) {
      return { base64: normalized.toString("base64"), mimeType: "image/jpeg" };
    }
  } catch {
    if (buffer.length <= MAX_INPUT_BYTES) {
      return { base64: buffer.toString("base64"), mimeType };
    }
  }
  const steps = [
    { width: 1024, quality: 82 },
    { width: 768, quality: 72 },
    { width: 640, quality: 62 },
  ];
  for (const s of steps) {
    const out = await sharp(buffer)
      .rotate()
      .resize({ width: s.width, withoutEnlargement: true })
      .jpeg({ quality: s.quality })
      .toBuffer();
    if (out.length <= MAX_INPUT_BYTES) {
      return { base64: out.toString("base64"), mimeType: "image/jpeg" };
    }
  }
  // Truong hop cuc doan: lay ban nho nhat, route van gui (API se quyet dinh).
  const smallest = await sharp(buffer)
    .rotate()
    .resize({ width: 512, withoutEnlargement: true })
    .jpeg({ quality: 55 })
    .toBuffer();
  return { base64: smallest.toString("base64"), mimeType: "image/jpeg" };
}

/** (3) Nen anh tra ve de base64 <= 4_000_000 ky tu (JSON < 4.5 MB). */
export async function compressOutputImage(
  base64: string,
  mimeType: string
): Promise<{ base64: string; mimeType: string }> {
  if (base64.length <= MAX_OUTPUT_BASE64_CHARS) {
    return { base64, mimeType };
  }
  const input = Buffer.from(base64, "base64");
  const steps = [
    { width: 1024, quality: 80 },
    { width: 896, quality: 68 },
    { width: 768, quality: 58 },
  ];
  for (const s of steps) {
    const out = await sharp(input)
      .resize({ width: s.width, withoutEnlargement: true })
      .jpeg({ quality: s.quality })
      .toBuffer();
    const b64 = out.toString("base64");
    if (b64.length <= MAX_OUTPUT_BASE64_CHARS) {
      return { base64: b64, mimeType: "image/jpeg" };
    }
  }
  throw new GeminiApiError(
    "OUTPUT_TOO_LARGE",
    "Anh AI tra ve qua lon de gui ve trinh duyet."
  );
}

/** (5) Chi retry loi tam thoi: 429/quota hoac 5xx. */
function isTransientError(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  if (status === 429 || (typeof status === "number" && status >= 500 && status <= 599)) {
    return true;
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    msg.includes("429") ||
    msg.includes("rate limit") ||
    msg.includes("quota") ||
    msg.includes("overloaded") ||
    msg.includes("unavailable") ||
    msg.includes("500") ||
    msg.includes("502") ||
    msg.includes("503")
  );
}

function isAbortError(err: unknown): boolean {
  if (err instanceof Error && err.name === "AbortError") return true;
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return msg.includes("abort") || msg.includes("aborted");
}

const SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

/**
 * Kiem tra nhanh (~10ms) xem anh AI tra ve co bi lap lai nguyen xi anh flat-lay
 * nen trang hoac anh nguoi dung goc hay khong (chong loi model bo qua viec ghep mat/ao).
 */
async function toTinyRgb(buf: Buffer): Promise<Buffer> {
  return sharp(buf)
    .resize(32, 40, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer();
}

function meanRgbDiff(a: Buffer, b: Buffer): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 255;
  let total = 0;
  for (let i = 0; i < len; i++) {
    total += Math.abs(a[i] - b[i]);
  }
  return total / len;
}

function hasPureWhiteCorners(rgb32x40: Buffer): boolean {
  // Kiem tra 4 goc (top-left, top-right, bottom-left, bottom-right)
  const w = 32;
  const h = 40;
  const coords = [
    [1, 1],
    [w - 2, 1],
    [1, h - 2],
    [w - 2, h - 2],
  ];
  return coords.every(([x, y]) => {
    const idx = (y * w + x) * 3;
    return rgb32x40[idx] > 236 && rgb32x40[idx + 1] > 236 && rgb32x40[idx + 2] > 236;
  });
}

async function isEchoedOutput(
  outputBuf: Buffer,
  portraitBuf: Buffer,
  referenceBuf: Buffer | null
): Promise<boolean> {
  try {
    const [outTiny, portTiny, refTiny] = await Promise.all([
      toTinyRgb(outputBuf),
      toTinyRgb(portraitBuf),
      referenceBuf ? toTinyRgb(referenceBuf) : Promise.resolve(null),
    ]);
    if (hasPureWhiteCorners(outTiny)) return true;
    if (refTiny && meanRgbDiff(outTiny, refTiny) < 22) return true;
    if (meanRgbDiff(outTiny, portTiny) < 10) return true;
    return false;
  } catch {
    return false;
  }
}

export async function generatePortraitImage(
  input: GeneratePortraitInput
): Promise<GeneratePortraitResult> {
  const { prompt, apiKey } = input;
  const model = input.model || DEFAULT_MODEL;

  if (!apiKey) {
    throw new GeminiApiError("MISSING_API_KEY", "Chua cau hinh GEMINI_API_KEY tren server.");
  }

  // (2) Chuan hoa EXIF + nen anh dau vao truoc khi gui.
  const portrait = await compressInputImage(
    Buffer.from(input.imageBase64, "base64"),
    input.mimeType
  );
  const portraitBuf = Buffer.from(portrait.base64, "base64");

  let reference: { base64: string; mimeType: string } | null = null;
  let referenceBuf: Buffer | null = null;
  if (input.referenceImageBase64 && input.referenceMimeType) {
    reference = { base64: input.referenceImageBase64, mimeType: input.referenceMimeType };
    referenceBuf = Buffer.from(reference.base64, "base64");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Thu tu chuan cho gemini-2.5-flash-image:
  // - Text prompt + Anh 1 = Chan dung nguoi dung (base canvas chinh) + Anh 2 = Flat-lay trang phuc nen trang.
  const buildParts = (useReference: boolean): Array<Record<string, unknown>> => {
    const activePrompt = useReference
      ? prompt
      : input.fallbackSingleImagePrompt || prompt;
    const arr: Array<Record<string, unknown>> = [
      { text: activePrompt },
      { inlineData: { mimeType: portrait.mimeType, data: portrait.base64 } },
    ];
    if (useReference && reference) {
      arr.push({ inlineData: { mimeType: reference.mimeType, data: reference.base64 } });
    }
    return arr;
  };

  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let useReference = Boolean(reference);

  // Toi da 2 attempt: attempt 0 dung [prompt, portrait, flatlay]; neu loi tam thoi (429/5xx)
  // hoac model bi lap lai flat-lay/anh goc, attempt 1 chuyen sang che do 1 anh (chi portrait + prompt).
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: buildParts(useReference) }],
        config: {
          responseModalities: ["IMAGE"],
          imageConfig: { aspectRatio: "4:5" },
          safetySettings: SAFETY_SETTINGS,
          // (1) Truyen abortSignal vao config.
          abortSignal: controller.signal,
        },
      });
      clearTimeout(timer);

      const candidate = response.candidates?.[0];
      const finishReason = candidate?.finishReason;
      if (
        finishReason === "SAFETY" ||
        finishReason === "IMAGE_SAFETY" ||
        finishReason === "PROHIBITED_CONTENT"
      ) {
        throw new GeminiApiError("SAFETY_BLOCKED", "Anh bi chan boi bo loc an toan.");
      }
      const imagePart = (candidate?.content?.parts ?? []).find(
        (p: { inlineData?: { data?: string; mimeType?: string } }) =>
          Boolean(p.inlineData?.data)
      );
      if (!imagePart?.inlineData?.data) {
        throw new GeminiApiError("GEMINI_NO_IMAGE", "Dich vu AI khong tra ve anh.");
      }

      // Kiem tra anti-echo: neu lan dau dung 2 anh ma model tra ve flat-lay nen trang
      // hoac anh goc chua thay do, tu dong thu lai 1 lan voi che do chinh sua 1 anh nguoi dung.
      const outRawBuf = Buffer.from(imagePart.inlineData.data, "base64");
      if (
        attempt === 0 &&
        useReference &&
        Date.now() + ATTEMPT_TIMEOUT_MS < deadline &&
        (await isEchoedOutput(outRawBuf, portraitBuf, referenceBuf))
      ) {
        console.warn("[portrait] Phat hien output trung flat-lay/anh goc, chuyen sang single-image edit.");
        useReference = false;
        continue;
      }

      // (3) Nen anh tra ve truoc khi tra ve client.
      const compressed = await compressOutputImage(
        imagePart.inlineData.data,
        imagePart.inlineData.mimeType || "image/png"
      );
      return {
        imageDataUrl: `data:${compressed.mimeType};base64,${compressed.base64}`,
        mimeType: compressed.mimeType,
      };
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof GeminiApiError) throw err;
      if (isAbortError(err)) {
        throw new GeminiApiError("TIMEOUT", "He thong AI phan hoi qua thoi gian quy dinh.");
      }
      const canRetry = attempt === 0 && isTransientError(err) && Date.now() + ATTEMPT_TIMEOUT_MS < deadline;
      if (canRetry) {
        await new Promise((r) => setTimeout(r, 1000));
        continue;
      }
      if (isTransientError(err)) {
        throw new GeminiApiError("RATE_LIMIT", "He thong dang qua tai, vui long thu lai sau it phut.");
      }
      throw new GeminiApiError("UPSTREAM_ERROR", "Dich vu AI gap su co, vui long thu lai sau.");
    }
  }
  throw new GeminiApiError("UPSTREAM_ERROR", "Dich vu AI gap su co, vui long thu lai sau.");
}

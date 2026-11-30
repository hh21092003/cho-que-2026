/**
 * POST /api/portrait — Viet Phuc (M3).
 * Contract (Master Plan v1.0): multipart/form-data
 *   portrait: File, costumeId: VF01|VF02|VF03, consent: boolean
 * Response: { success, imageDataUrl?, error?: { code, message } }
 *
 * Quy tac bat buoc:
 * - Validate consent === true PHIA SERVER, khong tin client.
 * - Validate costumeId thuoc 3 mau trong data/costumes.json.
 * - Gioi han file 2MB (F1 Mobile QA), chi nhan image/*; anh duoc nen
 *   xuong toi da 2MB trong lib/gemini.ts truoc khi gui API.
 * - Chi goi Gemini image API THAT khi co GEMINI_API_KEY + GEMINI_IMAGE_MODEL.
 *   Thieu key/model hoac API loi -> tra loi trung thuc, KHONG tra anh gia/mock.
 * - Khong log anh, khong luu anh chan dung len disk/Drive.
 * - Han muc server don gian: toi da 10 request / 10 phut / IP.
 */

import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { generatePortraitImage, GeminiApiError } from "@/lib/gemini";
import costumesData from "@/data/costumes.json";
import {
  buildPortraitPrompt,
  findReviewedCostume,
  getCostumeGarmentFilename,
  getCostumePreviewFilename,
  loadCostumes,
  normalizePortraitGender,
  type PortraitGender,
} from "@/lib/costumes";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2MB (F1 Mobile QA)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 10;

const VALID_COSTUME_IDS = new Set(["VF01", "VF02", "VF03"]);

/**
 * (4) Anh tham chieu THAT theo tung mau, tai tu referenceImages trong
 * costumes.json (Wikimedia Commons) va luu tai public/costumes/:
 * - VF01: Femme_annamite_coiffure_tonkin.jpg — Public Domain (PD-old-70)
 * - VF02: Vietnamese_woman_wearing_Ao_Nhat_Binh.jpg — CC BY-SA 4.0
 *   (credit da hien thi trong UI khi chon mau)
 * - VF03: Ao_ngu_than_on_postcard_dated_1904.JPG — Public Domain (pre-1931)
 * Neu file thieu (loi deploy), van tao anh bang chan dung goc, khong fail
 * request; chi log canh bao (khong log anh).
 */
const REFERENCE_FILES: Record<string, string> = {
  VF01: "vf01-ref.jpg",
  VF02: "vf02-ref.jpg",
  VF03: "vf03-ref.jpg",
};

async function loadReferenceImage(
  costumeId: string,
  gender: PortraitGender
): Promise<{ base64: string; mimeType: string } | null> {
  // Uu tien anh trang phuc co mau da cat bo guong mat mau (garment-only)
  // de AI chi lay khuon mat duy nhat tu anh nguoi dung tai len.
  const candidates = [
    getCostumeGarmentFilename(costumeId, gender),
    getCostumePreviewFilename(costumeId, gender),
    REFERENCE_FILES[costumeId],
  ].filter((f): f is string => Boolean(f));

  for (const file of candidates) {
    try {
      const buf = await fs.readFile(path.join(process.cwd(), "public", "costumes", file));
      if (buf.length > 0) {
        return { base64: buf.toString("base64"), mimeType: "image/jpeg" };
      }
    } catch {
      /* thu file du phong tiep theo */
    }
  }
  console.warn(`[portrait] Canh bao: khong doc duoc anh tham chieu cho ${costumeId} (${gender}).`);
  return null;
}

/** Kiem tra magic bytes that (lay tu gemini.ts cua Gemini G03). */
function hasValidMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46 &&
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50
    );
  }
  return false;
}

// Han muc don gian theo IP (bo nho tien trinh, du cho MVP).
const requestLog = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (requestLog.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (hits.length >= RATE_LIMIT_MAX) {
    requestLog.set(ip, hits);
    return true;
  }
  hits.push(now);
  requestLog.set(ip, hits);
  return false;
}

function errorResponse(
  status: number,
  code: string,
  message: string
): NextResponse {
  return NextResponse.json({ success: false, error: { code, message } }, { status });
}

/**
 * Prompt THAT tu costumes.json cua Gemini (M6): positivePromptEn +
 * negativePromptEn, ti le 4:5. Xem lib/costumes.ts buildPortraitPrompt.
 * Khong tu viet them chi tiet co phuc.
 */

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  if (isRateLimited(ip)) {
    return errorResponse(
      429,
      "RATE_LIMITED",
      "Ban gui qua nhieu yeu cau trong thoi gian ngan. Vui long doi vai phut roi thu lai."
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return errorResponse(
      400,
      "BAD_FORM",
      "Du lieu gui len khong dung dinh dang multipart/form-data."
    );
  }

  // 1. Validate consent PHIA SERVER (formData tra ve string).
  const consentRaw = form.get("consent");
  const consent = consentRaw === "true";
  if (!consent) {
    return errorResponse(
      400,
      "CONSENT_REQUIRED",
      "Ban can dong y gui anh cho dich vu AI moi tiep tuc duoc."
    );
  }

  // 2. Validate costumeId.
  const costumeId = form.get("costumeId");
  if (typeof costumeId !== "string" || !VALID_COSTUME_IDS.has(costumeId)) {
    return errorResponse(
      400,
      "INVALID_COSTUME",
      "Mau co phuc khong hop le. Chi nhan VF01, VF02 hoac VF03."
    );
  }
  const costume = findReviewedCostume(loadCostumes(costumesData), costumeId);
  if (!costume) {
    return errorResponse(
      400,
      "INVALID_COSTUME",
      "Mau co phuc khong co trong danh sach da kiem dinh."
    );
  }

  // 3. Validate file.
  const portrait = form.get("portrait");
  if (!(portrait instanceof File)) {
    return errorResponse(400, "MISSING_PORTRAIT", "Chua co anh chan dung.");
  }
  if (!portrait.type.startsWith("image/")) {
    return errorResponse(
      400,
      "INVALID_FILE_TYPE",
      "Chi nhan file anh (JPG, PNG, WebP...)."
    );
  }
  if (portrait.size > MAX_FILE_BYTES) {
    return errorResponse(
      400,
      "FILE_TOO_LARGE",
      "Anh vuot qua 2MB. Ban chon anh nho hon roi thu lai."
    );
  }
  if (portrait.size === 0) {
    return errorResponse(400, "EMPTY_FILE", "File anh rong.");
  }

  // 4. Kiem tra cau hinh API THAT truoc khi goi.
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_IMAGE_MODEL;
  if (!apiKey || !model) {
    // Chi log cau hinh thieu, khong log anh.
    console.error(
      "[portrait] BLOCKED: thieu cau hinh API.",
      `apiKey=${apiKey ? "set" : "missing"}`,
      `model=${model ? "set" : "missing"}`
    );
    return errorResponse(
      503,
      "API_NOT_CONFIGURED",
      "Chuc nang tao anh AI chua san sang: may chu chua co API key hoac model anh. Vui long thu lai sau khi ban to chuc cap key."
    );
  }

  // 5. Goi Gemini THAT (SDK @google/genai, model gemini-2.5-flash-image).
  // Khong luu anh, khong log anh.
  try {
    const buffer = Buffer.from(await portrait.arrayBuffer());
    if (!hasValidMagicBytes(buffer, portrait.type)) {
      return errorResponse(
        400,
        "INVALID_IMAGE",
        "File anh khong dung dinh dang anh that (JPEG, PNG, WebP). Ban chon file anh khac."
      );
    }
    const gender = normalizePortraitGender(form.get("gender"));
    const reference = await loadReferenceImage(costumeId, gender);
    const result = await generatePortraitImage({
      imageBase64: buffer.toString("base64"),
      mimeType: portrait.type || "image/jpeg",
      prompt: buildPortraitPrompt(costume, gender),
      apiKey,
      model,
      referenceImageBase64: reference?.base64,
      referenceMimeType: reference?.mimeType,
    });
    console.info(
      `[portrait] OK costume=${costumeId} gender=${gender} size=${portrait.size} mime=${portrait.type}`
    );
    return NextResponse.json({ success: true, imageDataUrl: result.imageDataUrl });
  } catch (err) {
    // (6) Chi tra thong diep chung chung ra UI, KHONG kem chi tiet upstream.
    // Chi log ma loi + status, khong log anh hay key.
    if (err instanceof GeminiApiError) {
      console.error(`[portrait] Gemini loi: code=${err.code} status=${err.status ?? "-"}`);
      const safe = GENERIC_ERRORS[err.code] ?? {
        status: 502,
        message: "Khong the tao anh luc nay. Ban thu lai sau.",
      };
      return errorResponse(safe.status, err.code, safe.message);
    }
    console.error("[portrait] Loi khong xac dinh khi goi AI.");
    return errorResponse(
      502,
      "AI_ERROR",
      "Dich vu AI gap su co. Ban thu lai sau it phut."
    );
  }
}

/** (6) Thong diep chung chung theo ma loi; khong bao gio de lo chi tiet upstream. */
const GENERIC_ERRORS: Record<string, { status: number; message: string }> = {
  MISSING_API_KEY: {
    status: 503,
    message: "Chuc nang tao anh AI chua san sang: may chu chua co API key. Vui long thu lai sau.",
  },
  MISSING_MODEL: {
    status: 503,
    message: "Chuc nang tao anh AI chua san sang: may chu chua co model anh. Vui long thu lai sau.",
  },
  TIMEOUT: {
    status: 502,
    message: "He thong AI phan hoi qua thoi gian quy dinh. Ban thu lai sau.",
  },
  RATE_LIMIT: {
    status: 429,
    message: "He thong dang co nhieu luot tao anh. Ban doi vai phut roi thu lai.",
  },
  SAFETY_BLOCKED: {
    status: 400,
    message: "Anh khong the xu ly theo tieu chuan an toan. Ban thu anh chan dung ro mat, du sang khac.",
  },
  GEMINI_NO_IMAGE: {
    status: 502,
    message: "Dich vu AI khong tra ve anh. Ban thu lai hoac doi anh chan dung khac.",
  },
  OUTPUT_TOO_LARGE: {
    status: 502,
    message: "Anh AI tra ve qua lon de gui ve trinh duyet. Ban thu lai sau.",
  },
  UPSTREAM_ERROR: {
    status: 502,
    message: "Dich vu AI gap su co. Ban thu lai sau it phut.",
  },
};

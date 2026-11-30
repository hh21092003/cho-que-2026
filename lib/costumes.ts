/**
 * lib/costumes.ts — M6 (tich hop du lieu Gemini G02, 30/11/2026 13:00 ICT).
 *
 * Schema THAT cua Gemini (data/costumes.json, copy nguyen ven, khong cat bot):
 * mang cac Costume { id, name, nameEn, period, summary, visualFeatures,
 * colorPalette, genderSupport, historicalSources[], referenceImages[],
 * prompt: { aspectRatio, positivePromptEn, negativePromptEn },
 * disclaimer, reviewed }.
 * - prompt la OBJECT, khong phai string.
 * - referenceImages: { label, fileUrl, author, license, usageRights }.
 * - historicalSources: { title, url }.
 * - reviewed === true cho ca 3 mau (VF01/VF02/VF03).
 *
 * Quy tac: khong sua noi dung di san; chi doc va hien thi dung truong
 * Gemini ban giao. Anh tham chieu chi hien thi dang link + label + license,
 * khong nhung anh truc tiep tu URL trang Commons.
 */

export interface CostumePrompt {
  aspectRatio: string;
  positivePromptEn: string;
  negativePromptEn: string;
}

export interface HistoricalSource {
  title: string;
  url: string;
}

export interface ReferenceImage {
  label: string;
  fileUrl: string;
  author: string;
  license: string;
  usageRights: string;
  /** v1.1: credit day du de hien thi (vd VF02 CC BY-SA 4.0). */
  attributionText?: string;
  attributionRequired?: boolean;
  localFilename?: string;
  pageUrl?: string;
  publicUiAllowed?: boolean;
  sha1?: string;
  sizeBytes?: number;
  dimensions?: string;
}

export interface VisualFeatures {
  panels?: string;
  collar?: string;
  sleeves?: string;
  materials?: string;
  accessories?: string;
}

export interface Costume {
  id: string;
  name: string;
  nameEn?: string;
  period?: string;
  summary?: string;
  visualFeatures?: VisualFeatures;
  colorPalette?: string[];
  genderSupport?: string[];
  historicalSources?: HistoricalSource[];
  referenceImages?: ReferenceImage[];
  prompt: CostumePrompt;
  disclaimer?: string;
  reviewed?: boolean;
  /** v1.1: gioi han anh dau vao (2097152 = 2MB), khop route + lib/gemini. */
  maxInputImageBytes?: number;
  /** v1.1: anh bi loai khoi production (vd VF02 loai 1 anh tham chieu). */
  excludedReferenceImages?: Array<{ pageUrl: string; reason: string }>;
}

export const VALID_COSTUME_IDS = ["VF01", "VF02", "VF03"] as const;
export type CostumeId = (typeof VALID_COSTUME_IDS)[number];

export function isValidCostumeId(value: string): value is CostumeId {
  return (VALID_COSTUME_IDS as readonly string[]).includes(value);
}

/**
 * costumes.json cua Gemini la mang tran. Chap nhan ca dang cu
 * { costumes: [...] } de khong vo neu du lieu doi dang.
 */
export function loadCostumes(raw: unknown): Costume[] {
  const arr = Array.isArray(raw)
    ? raw
    : (raw as { costumes?: unknown } | null)?.costumes;
  if (!Array.isArray(arr)) return [];
  return arr.filter(
    (c): c is Costume =>
      typeof c === "object" &&
      c !== null &&
      typeof (c as Costume).id === "string" &&
      typeof (c as Costume).prompt === "object" &&
      (c as Costume).prompt !== null &&
      typeof (c as Costume).prompt.positivePromptEn === "string"
  );
}

/** Chi mau da kiem dinh (reviewed === true) moi duoc dung de tao anh. */
export function findReviewedCostume(
  costumes: Costume[],
  id: string
): Costume | null {
  const c = costumes.find((x) => x.id === id);
  if (!c || c.reviewed !== true) return null;
  return c;
}

/**
 * Prompt THAT tu costumes.json cua Gemini: positivePromptEn day du
 * + negativePromptEn + ti le 4:5. Khong tu viet them chi tiet co phuc.
 */
export function buildPortraitPrompt(costume: Costume): string {
  const p = costume.prompt;
  return [
    p.positivePromptEn.trim(),
    "",
    `Aspect ratio: ${p.aspectRatio || "4:5"}.`,
    `Avoid: ${p.negativePromptEn.trim()}`,
  ].join("\n");
}

/** Credit bat buoc khi hien thi anh tham chieu VF02 (CC BY-SA 4.0). */
export const VF02_CREDIT =
  "Ảnh tư liệu: Gia đình GS. Nguyễn Văn Huyên / Wikimedia Commons (CC BY-SA 4.0)";

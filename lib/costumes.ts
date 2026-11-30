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

export type PortraitGender = "female" | "male";

export function normalizePortraitGender(value: unknown): PortraitGender {
  return value === "male" ? "male" : "female";
}

export function getCostumePreviewFilename(
  costumeId: string,
  gender: PortraitGender = "female"
): string | null {
  if (!isValidCostumeId(costumeId)) return null;
  return `${costumeId.toLowerCase()}-${gender}.jpg`;
}

export function getCostumePreviewPath(
  costumeId: string,
  gender: PortraitGender = "female"
): string {
  const file = getCostumePreviewFilename(costumeId, gender);
  return file ? `/costumes/${file}` : "/costumes/vf01-female.jpg";
}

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
 * Xây dựng prompt tạo ảnh chân dung cổ phục có màu sắc chân thực:
 * - Ảnh 1 (ảnh người dùng tải lên): tham chiếu ĐỘC NHẤT cho gương mặt và đặc điểm nhận diện.
 * - Ảnh 2 (ảnh cổ phục màu có sẵn theo phiên bản Nam/Nữ): tham chiếu trang phục, màu sắc, chất liệu và phom dáng.
 */
export function buildPortraitPrompt(
  costume: Costume,
  gender: PortraitGender = "female"
): string {
  const p = costume.prompt;

  const maleCostumeGuidance: Record<string, string> = {
    VF01:
      "Dress the exact person from Image 1 in the traditional Vietnamese Nguyen Dynasty MEN'S Áo Tấc ceremonial robe shown in Image 2: loose straight-cut five-panel wide-sleeved robe (tay thụng) in rich matte silk brocade with standing lập lĩnh collar, crisp white inner collar edge, five traditional buttons along the right side, wide ivory silk trousers, and traditional black Vietnamese khăn đóng turban.",
    VF02:
      "Dress the exact person from Image 1 in the traditional Vietnamese Nguyen Dynasty MEN'S royal court ceremonial robe shown in Image 2: stately loose straight-cut vermilion-red and imperial gold Vietnamese silk brocade robe with circular phoenix/floral medallions, standing collar with white inner edge, five buttons on the right, wide ceremonial sleeves with subtle traditional five-color (ngũ sắc) sleeve borders, ivory trousers, and traditional royal Vietnamese khăn xếp turban. Strictly masculine Nguyen Dynasty styling — no feminine jewelry or makeup.",
    VF03:
      "Dress the exact person from Image 1 in the traditional Vietnamese MEN'S Áo Ngũ Thân tay chẽn robe shown in Image 2: modest relaxed straight-cut five-panel tunic in deep heritage indigo-blue matte Lã Khê silk with visible vertical center seam, low standing collar with white inner collar edge, five traditional right-side buttons, fitted narrow sleeves (tay chẽn), ivory silk trousers, and traditional black Vietnamese khăn đóng.",
  };

  const costumeInstruction =
    gender === "male"
      ? maleCostumeGuidance[costume.id] || p.positivePromptEn.trim()
      : p.positivePromptEn.trim();

  return [
    "TASK: Create a vibrant, natural, full-color photorealistic 4:5 portrait photograph.",
    "",
    "IMAGE 1 (USER PORTRAIT — FACE IDENTITY REFERENCE):",
    "- Strictly preserve the EXACT person from Image 1: identical facial structure, eyes, eyebrows, nose, lips, jawline, skin tone, apparent age, and natural expression.",
    "- Do NOT copy the face of the model in Image 2. Only use Image 1 for the person's face and identity.",
    "",
    "IMAGE 2 (COSTUME REFERENCE — FULL-COLOR VIETNAMESE HERITAGE OUTFIT):",
    "- Use Image 2 strictly as the costume reference for fabric color, brocade texture, silhouette, collar, sleeves, embroidery, and Vietnamese heritage styling.",
    costumeInstruction,
    "",
    "PHOTOGRAPHIC REQUIREMENTS:",
    `- Subject styling: ${gender === "male" ? "authentic masculine Vietnamese heritage portrait" : "authentic feminine Vietnamese heritage portrait"}.`,
    "- Full-color natural daylight photography with rich, lifelike colors, warm Vietnamese heritage courtyard background (Thăng Long / Huế / Hanoi traditional architecture), shallow depth of field, sharp focus on the face.",
    "- Framing: classic 4:5 vertical portrait showing head, shoulders, torso, and costume details clearly (never crop the head or face).",
    `Aspect ratio: ${p.aspectRatio || "4:5"}.`,
    `Avoid: black and white, monochrome, sepia, desaturated, vintage faded tint, altered face, different person, face from Image 2, ${p.negativePromptEn.trim()}`,
  ].join("\n");
}

/** Credit bat buoc khi hien thi anh tham chieu VF02 (CC BY-SA 4.0). */
export const VF02_CREDIT =
  "Ảnh tư liệu: Gia đình GS. Nguyễn Văn Huyên / Wikimedia Commons (CC BY-SA 4.0)";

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

export function getCostumeGarmentFilename(
  costumeId: string,
  gender: PortraitGender = "female"
): string | null {
  if (!isValidCostumeId(costumeId)) return null;
  return `${costumeId.toLowerCase()}-${gender}-garment.jpg`;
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
 * Xây dựng prompt chuẩn ghép trang phục theo mẫu chính thức của Gemini Image Editing:
 * - Ảnh thứ nhất (first image): ảnh trang phục cổ phục có màu (đã cắt bỏ đầu/mặt để tránh AI sao chép mặt mẫu).
 * - Ảnh thứ hai (second image): ảnh chân dung người dùng tải lên (gương mặt duy nhất trong request).
 * - Yêu cầu thay toàn bộ trang phục hiện tại và bối cảnh của người ở ảnh 2 bằng cổ phục ở ảnh 1,
 *   giữ nguyên 100% gương mặt người ở ảnh 2 và xuất ảnh chân dung có màu tự nhiên 4:5.
 */
export function buildPortraitPrompt(
  costume: Costume,
  gender: PortraitGender = "female"
): string {
  const outfitDetails: Record<PortraitGender, Record<string, string>> = {
    female: {
      VF01:
        "the deep crimson-red Vietnamese Nguyen Dynasty Áo Tấc ceremonial robe from the first image (loose five-panel wide-sleeved tunic with standing lập lĩnh collar, crisp white inner collar edge, right-side buttons, subtle floral silk brocade, wide flowing tay thụng sleeves, and ivory-white wide-leg silk trousers), paired with a neat traditional black Vietnamese khăn vấn wrapped headdress",
      VF02:
        "the vermilion-red and imperial gold Vietnamese Nguyen Dynasty royal court Áo Nhật Bình from the first image (wide symmetrical embroidered rectangular front collar đối khâm, gold kiềng neck ring, circular phoenix brocade medallions, wide sleeves with five-color ngũ sắc banded cuffs, and ivory-white silk trousers), paired with a traditional golden-yellow Vietnamese khăn vành dây wrapped court headdress",
      VF03:
        "the deep heritage indigo-blue Vietnamese Áo Ngũ Thân tay chẽn from the first image (modest relaxed straight-cut five-panel Lã Khê matte silk tunic with visible center seam, low standing collar with white inner edge, fitted narrow sleeves, and ivory-white silk trousers), paired with a neat traditional dark Vietnamese khăn vấn headdress",
    },
    male: {
      VF01:
        "the deep crimson-burgundy Vietnamese Nguyen Dynasty Men's Áo Tấc ceremonial robe from the first image (loose stately five-panel wide-sleeved silk brocade robe with standing lập lĩnh collar, crisp white inner collar edge, right-side buttons, wide flowing tay thụng sleeves, and ivory-white trousers), paired with a neat traditional black Vietnamese khăn đóng turban",
      VF02:
        "the vermilion-red and imperial gold Vietnamese Nguyen Dynasty Men's royal court ceremonial robe from the first image (stately loose silk brocade robe with circular golden medallions, standing collar with white inner edge, right-side buttons, wide sleeves with five-color ngũ sắc borders, and ivory-white trousers), paired with a stately dark-navy and gold-accented Vietnamese khăn đóng turban",
      VF03:
        "the deep heritage indigo-blue Vietnamese Men's Áo Ngũ Thân tay chẽn from the first image (relaxed straight-cut five-panel Lã Khê matte silk tunic with visible center seam, low standing collar with white inner edge, right-side buttons, fitted narrow sleeves, and ivory-white trousers), paired with a neat traditional black Vietnamese khăn đóng turban",
    },
  };

  const outfitSpec =
    outfitDetails[gender][costume.id] ||
    "the traditional Vietnamese heritage outfit shown in the first image";
  const subjectNoun = gender === "male" ? "man" : "woman";

  return [
    `Create a new, vibrant, full-color photorealistic 4:5 portrait photograph by combining the two provided images.`,
    `Take ${outfitSpec} from the first image and dress the exact ${subjectNoun} from the second image in it.`,
    `CRITICAL FACE IDENTITY RULE: The person in the generated photograph MUST be the exact same person from the second image. Preserve their exact face, facial structure, eyes, eyebrows, nose, lips, jawline, skin tone, apparent age, and natural expression with 100% likeness.`,
    `CRITICAL OUTFIT & SCENE TRANSFORMATION RULE: Completely replace the person's original modern clothing and original background from the second image. Do NOT return the second image unchanged and do NOT keep their original clothes. Dress them fully in the exact Vietnamese heritage costume from the first image (matching its exact colors, brocade pattern, collar, and sleeves).`,
    `COMPOSITION & LIGHTING: Natural waist-up / three-quarter vertical 4:5 portrait of the person from the second image standing gracefully in a warm, sun-dappled traditional Vietnamese heritage courtyard (Thăng Long / Huế / Hanoi timber architecture), soft natural daylight harmonizing the face and outfit seamlessly, shallow depth of field, sharp focus on the face, rich true-to-life color photography.`,
    `Avoid: returning the original photo unchanged, keeping modern clothes, black and white, monochrome, sepia, desaturated vintage filter, altered face, different person, ${costume.prompt.negativePromptEn.trim()}`,
  ].join("\n\n");
}

/** Credit bat buoc khi hien thi anh tham chieu VF02 (CC BY-SA 4.0). */
export const VF02_CREDIT =
  "Ảnh tư liệu: Gia đình GS. Nguyễn Văn Huyên / Wikimedia Commons (CC BY-SA 4.0)";

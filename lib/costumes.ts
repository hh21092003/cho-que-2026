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
  if (costumeId === "VF01") return "vf01-flatlay.jpg";
  if (costumeId === "VF03") return "vf03-flatlay.jpg";
  return gender === "male" ? "vf02-male-flatlay.jpg" : "vf02-female-flatlay.jpg";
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
 * Xây dựng prompt chỉnh sửa ảnh chân dung người dùng mặc cổ phục Việt Nam:
 * - Ảnh 1 (first image): ảnh chân dung người dùng tải lên (khung nền chính để giữ nguyên khuôn mặt).
 * - Ảnh 2 (second image, tùy chọn): ảnh phẳng trang phục (flat-lay trên nền trắng tinh, hoàn toàn không có người/bối cảnh)
 *   dùng làm tham chiếu màu sắc, hoa văn và chất liệu vải.
 */
export function buildPortraitPrompt(
  costume: Costume,
  gender: PortraitGender = "female",
  hasReferenceImage = true
): string {
  const outfitDetails: Record<PortraitGender, Record<string, string>> = {
    female: {
      VF01:
        "a deep crimson-red traditional Vietnamese Nguyen Dynasty Áo Tấc ceremonial robe (loose five-panel wide-sleeved tunic with standing lập lĩnh collar, crisp white inner collar edge, five small buttons fastening along the right side, subtle floral silk brocade, very wide flowing tay thụng sleeves, and ivory-white wide-leg silk trousers), paired with a neat traditional black Vietnamese khăn vấn wrapped headdress",
      VF02:
        "a vermilion-red and imperial gold traditional Vietnamese Nguyen Dynasty royal court Áo Nhật Bình (loose straight-cut brocade robe with wide symmetrical embroidered rectangular front collar đối khâm, subtle gold kiềng neck ring, circular golden phoenix medallions, wide sleeves with five-color ngũ sắc banded cuffs, and ivory-white silk trousers), paired with a traditional golden-yellow Vietnamese khăn vành dây wrapped court headdress",
      VF03:
        "a deep heritage indigo-blue traditional Vietnamese Áo Ngũ Thân tay chẽn (modest relaxed straight-cut five-panel Lã Khê matte silk tunic with visible center seam, low standing collar with crisp white inner edge, five small right-side buttons, neat narrow fitted sleeves, and ivory-white wide-leg silk trousers), paired with a neat traditional dark Vietnamese khăn vấn headdress",
    },
    male: {
      VF01:
        "a deep crimson-burgundy traditional Vietnamese Nguyen Dynasty Men's Áo Tấc ceremonial robe (loose stately five-panel wide-sleeved silk brocade robe with standing lập lĩnh collar, crisp white inner collar edge, five buttons along the right side, wide flowing tay thụng sleeves, and ivory-white trousers), paired with a neat traditional black Vietnamese khăn đóng turban",
      VF02:
        "a vermilion-red and imperial gold traditional Vietnamese Nguyen Dynasty Men's royal court ceremonial robe (stately loose straight-cut silk brocade robe with circular golden medallions, standing mandarin collar with crisp white inner edge, five buttons on the right, wide ceremonial sleeves with five-color ngũ sắc embroidered borders, and ivory-white trousers), paired with a stately dark-navy and gold-accented Vietnamese khăn đóng turban (strictly masculine styling, no feminine jewelry or makeup)",
      VF03:
        "a deep heritage indigo-blue traditional Vietnamese Men's Áo Ngũ Thân tay chẽn (relaxed straight-cut five-panel Lã Khê matte silk tunic with visible center seam, low standing collar with crisp white inner edge, five right-side buttons, neat fitted narrow sleeves, and ivory-white trousers), paired with a neat traditional black Vietnamese khăn đóng turban",
    },
  };

  const outfitSpec = outfitDetails[gender][costume.id] || costume.prompt.positivePromptEn.trim();
  const subjectNoun = gender === "male" ? "man" : "woman";

  const referenceClause = hasReferenceImage
    ? `Use the isolated garment flat-lay shown on the white background in the second image strictly as a fabric, color, embroidery, and outfit design reference. NEVER output a flat-lay clothing photo or a white studio background — always output a real photograph of the human person from the first image wearing the costume.`
    : `Render the traditional Vietnamese costume with rich, authentic silk brocade textures and accurate traditional tailoring.`;

  return [
    `Edit and re-photograph the exact ${subjectNoun} shown in the first image into a vibrant, realistic, full-color 4:5 portrait photograph wearing ${outfitSpec}.`,
    `FACE & IDENTITY (HIGHEST PRIORITY): Keep the EXACT person from the first image with 100% likeness — identical face, facial structure, eyes, eyebrows, nose, lips, jawline, skin tone, apparent age, and natural warm expression. The person's full head and face must be clearly visible, sharply focused, and naturally lit in the upper-middle portrait area.`,
    `OUTFIT & BACKGROUND TRANSFORMATION: Completely replace the person's current modern clothes and original background from the first image. Dress them fully in ${outfitSpec}. ${referenceClause}`,
    `SCENE & CAMERA: A crisp, natural full-color 4:5 three-quarter / waist-up portrait of this person standing gracefully in a warm, sun-dappled traditional Vietnamese heritage courtyard (Thăng Long / Huế / Hanoi wooden architecture and warm brick), soft natural daylight, shallow depth of field, authentic editorial photography.`,
    `Avoid: headless body, flat-lay clothing on white background, returning the input image unchanged, keeping modern clothes, black and white, monochrome, sepia, desaturated tint, altered face, different person, ${costume.prompt.negativePromptEn.trim()}`,
  ].join("\n\n");
}

/** Credit bat buoc khi hien thi anh tham chieu VF02 (CC BY-SA 4.0). */
export const VF02_CREDIT =
  "Ảnh tư liệu: Gia đình GS. Nguyễn Văn Huyên / Wikimedia Commons (CC BY-SA 4.0)";

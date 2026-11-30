/** lib/validation.ts - M2 (Lộc Kiều).
 *  Validate contract fortunes.json theo 00 - MASTER PLAN v1.0.
 *  Quy tắc cứng: chỉ quẻ có reviewed === true VÀ vượt qua mọi kiểm tra
 *  mới được hiển thị. Không có ngoại lệ, không có fallback dữ liệu giả.
 */

export type FortuneCategory = "EDU" | "LOV" | "CAR" | "WEA" | "PEA" | "FUT";

export const FORTUNE_CATEGORIES: FortuneCategory[] = [
  "EDU",
  "LOV",
  "CAR",
  "WEA",
  "PEA",
  "FUT",
];

export const CATEGORY_LABELS: Record<FortuneCategory, string> = {
  EDU: "Học hành - thi cử",
  LOV: "Tình duyên",
  CAR: "Công danh - sự nghiệp",
  WEA: "Tài lộc - kinh doanh",
  PEA: "Gia đạo - bình an",
  FUT: "Định hướng tương lai",
};

export interface FortuneSource {
  edition: string;
  lines: string;
  url: string;
}

export interface LuckyCharacter {
  han: string;
  hanViet: string;
  meaning: string;
}

export interface Couplet {
  upperHan: string;
  lowerHan: string;
  upperHanViet: string;
  lowerHanViet: string;
  upperMeaning: string;
  lowerMeaning: string;
  attribution: string;
}

export interface Fortune {
  id: string;
  category: FortuneCategory;
  title: string;
  poem: [string, string];
  source: FortuneSource;
  explanation: string;
  advice: string;
  luckyCharacter: LuckyCharacter;
  couplet: Couplet;
  reviewed: boolean;
}

/** Đếm từ theo khoảng trắng. Gần đúng cho tiếng Việt; đủ để kiểm tra
 *  khoảng 40-60 từ (luận giải) và 50-80 từ (lời khuyên) theo Master Plan. */
export function countWords(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return text.trim() === "" ? 0 : words.length;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Validate một quẻ theo đúng contract. Trả về danh sách lỗi;
 * mảng rỗng nghĩa là hợp lệ. Quẻ chưa duyệt (reviewed !== true)
 * luôn trả về lỗi, kể cả khi các trường còn lại đều đủ.
 */
export function validateFortune(value: unknown): string[] {
  const errors: string[] = [];
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return ["Quẻ phải là một object."];
  }
  const f = value as Record<string, unknown>;
  const id = typeof f.id === "string" ? f.id : "(không rõ id)";

  if (!isNonEmptyString(f.id)) errors.push(`${id}: thiếu id.`);
  if (!FORTUNE_CATEGORIES.includes(f.category as FortuneCategory)) {
    errors.push(`${id}: category phải là một trong EDU | LOV | CAR | WEA | PEA | FUT.`);
  }
  if (!isNonEmptyString(f.title)) errors.push(`${id}: thiếu title.`);

  // Thơ: đúng 2 câu, liền nhau, không rỗng.
  if (!Array.isArray(f.poem) || f.poem.length !== 2) {
    errors.push(`${id}: poem phải là mảng đúng 2 câu thơ.`);
  } else if (!f.poem.every(isNonEmptyString)) {
    errors.push(`${id}: poem có câu trống.`);
  }

  // Nguồn: ấn bản xác định + số dòng + url.
  if (typeof f.source !== "object" || f.source === null) {
    errors.push(`${id}: thiếu source.`);
  } else {
    const s = f.source as Record<string, unknown>;
    if (!isNonEmptyString(s.edition)) errors.push(`${id}: source.edition trống.`);
    if (!isNonEmptyString(s.lines)) errors.push(`${id}: source.lines trống.`);
    if (!isNonEmptyString(s.url)) errors.push(`${id}: source.url trống.`);
  }

  // Luận giải 40-60 từ, lời khuyên 50-80 từ (Master Plan v1.0).
  if (!isNonEmptyString(f.explanation)) {
    errors.push(`${id}: thiếu explanation.`);
  } else {
    const n = countWords(f.explanation);
    if (n < 40 || n > 60) {
      errors.push(`${id}: explanation có ${n} từ, yêu cầu 40-60 từ.`);
    }
  }
  if (!isNonEmptyString(f.advice)) {
    errors.push(`${id}: thiếu advice.`);
  } else {
    const n = countWords(f.advice);
    if (n < 50 || n > 80) {
      errors.push(`${id}: advice có ${n} từ, yêu cầu 50-80 từ.`);
    }
  }

  // Chữ tặng.
  if (typeof f.luckyCharacter !== "object" || f.luckyCharacter === null) {
    errors.push(`${id}: thiếu luckyCharacter.`);
  } else {
    const c = f.luckyCharacter as Record<string, unknown>;
    if (!isNonEmptyString(c.han)) errors.push(`${id}: luckyCharacter.han trống.`);
    if (!isNonEmptyString(c.hanViet)) errors.push(`${id}: luckyCharacter.hanViet trống.`);
    if (!isNonEmptyString(c.meaning)) errors.push(`${id}: luckyCharacter.meaning trống.`);
  }

  // Câu đối: đủ cả hai vế, chữ Hán + âm Hán Việt + dịch nghĩa + nguồn gốc.
  if (typeof f.couplet !== "object" || f.couplet === null) {
    errors.push(`${id}: thiếu couplet.`);
  } else {
    const c = f.couplet as Record<string, unknown>;
    const fields = [
      "upperHan",
      "lowerHan",
      "upperHanViet",
      "lowerHanViet",
      "upperMeaning",
      "lowerMeaning",
      "attribution",
    ] as const;
    for (const field of fields) {
      if (!isNonEmptyString(c[field])) {
        errors.push(`${id}: couplet.${field} trống.`);
      }
    }
  }

  // Cửa kiểm định: bắt buộc reviewed === true.
  if (f.reviewed !== true) {
    errors.push(`${id}: reviewed !== true, chưa được kiểm định - không đưa lên production.`);
  }
  return errors;
}

/** true chỉ khi quẻ hợp lệ hoàn toàn, bao gồm reviewed === true. */
export function isValidReviewedFortune(value: unknown): value is Fortune {
  return validateFortune(value).length === 0;
}

/**
 * Lọc danh sách thô chỉ còn quẻ đã duyệt và hợp lệ.
 * Trả về cả quẻ hợp lệ và báo cáo lỗi của quẻ bị loại, để page
 * và QA thấy rõ vì sao một quẻ không hiển thị.
 */
export function filterReviewedFortunes(
  raw: unknown
): { valid: Fortune[]; rejected: { id: string; errors: string[] }[] } {
  if (!Array.isArray(raw)) {
    return { valid: [], rejected: [{ id: "(dữ liệu không phải mảng)", errors: ["fortunes.json phải là một mảng."] }] };
  }
  const valid: Fortune[] = [];
  const rejected: { id: string; errors: string[] }[] = [];
  for (const item of raw) {
    const errors = validateFortune(item);
    const id =
      typeof item === "object" && item !== null && typeof (item as Record<string, unknown>).id === "string"
        ? ((item as Record<string, unknown>).id as string)
        : "(không rõ id)";
    if (errors.length === 0) {
      valid.push(item as Fortune);
    } else {
      rejected.push({ id, errors });
    }
  }
  return { valid, rejected };
}

/** Đếm quẻ đã duyệt theo từng nhóm. */
export function countByCategory(fortunes: Fortune[]): Record<FortuneCategory, number> {
  const counts: Record<FortuneCategory, number> = {
    EDU: 0,
    LOV: 0,
    CAR: 0,
    WEA: 0,
    PEA: 0,
    FUT: 0,
  };
  for (const f of fortunes) {
    if (f.category in counts) counts[f.category] += 1;
  }
  return counts;
}

/** Bốc ngẫu nhiên một quẻ trong nhóm. Trả null khi nhóm không có quẻ nào. */
export function pickRandomFortune(fortunes: Fortune[], category: FortuneCategory): Fortune | null {
  const pool = fortunes.filter((f) => f.category === category);
  if (pool.length === 0) return null;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}

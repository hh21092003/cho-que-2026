import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  Check,
  Coins,
  Compass,
  GraduationCap,
  Heart,
  Home,
} from "lucide-react";
import type { FortuneCategory } from "@/lib/validation";
import { CATEGORY_LABELS, FORTUNE_CATEGORIES } from "@/lib/validation";

interface CategoryPickerProps {
  selected: FortuneCategory;
  counts: Record<FortuneCategory, number>;
  onSelect: (category: FortuneCategory) => void;
  disabled?: boolean;
}

const CATEGORY_ICONS: Record<FortuneCategory, LucideIcon> = {
  EDU: GraduationCap,
  LOV: Heart,
  CAR: Briefcase,
  WEA: Coins,
  PEA: Home,
  FUT: Compass,
};

const SHORT_LABELS: Record<FortuneCategory, string> = {
  EDU: "Học hành · Thi cử",
  LOV: "Tình duyên",
  CAR: "Công danh · Sự nghiệp",
  WEA: "Tài lộc · Kinh doanh",
  PEA: "Gia đạo · Bình an",
  FUT: "Định hướng tương lai",
};

/** Chọn 1 trong 6 lĩnh vực Lộc Kiều — tối ưu chạm một tay trên di động. */
export function CategoryPicker({
  selected,
  counts,
  onSelect,
  disabled = false,
}: CategoryPickerProps) {
  return (
    <fieldset className="domain-fieldset">
      <legend className="section-label section-label--red">
        Chọn lĩnh vực gieo quẻ
      </legend>
      <div
        className="domain-grid"
        role="group"
        aria-label="Sáu lĩnh vực gieo quẻ Lộc Kiều"
      >
        {FORTUNE_CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category];
          const isSelected = selected === category;
          const isUnavailable = counts[category] === 0;
          return (
            <button
              key={category}
              type="button"
              className="domain-card"
              aria-pressed={isSelected}
              aria-label={CATEGORY_LABELS[category]}
              disabled={disabled || isUnavailable}
              onClick={() => onSelect(category)}
            >
              <span className="domain-card__icon" aria-hidden="true">
                <Icon size={18} strokeWidth={1.85} />
              </span>
              <span className="domain-card__label">{SHORT_LABELS[category]}</span>
              {isSelected ? (
                <span className="domain-card__check" aria-hidden="true">
                  <Check size={16} strokeWidth={2.4} />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

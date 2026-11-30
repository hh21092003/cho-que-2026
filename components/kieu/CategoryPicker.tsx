import type { FortuneCategory } from "@/lib/validation";
import { CATEGORY_LABELS, FORTUNE_CATEGORIES } from "@/lib/validation";

interface CategoryPickerProps {
  selected: FortuneCategory;
  counts: Record<FortuneCategory, number>;
  onSelect: (category: FortuneCategory) => void;
  disabled?: boolean;
}

/** Chọn 1 trong 6 nhóm quẻ. Hiển thị số quẻ đã kiểm định của từng nhóm. */
export function CategoryPicker({ selected, counts, onSelect, disabled = false }: CategoryPickerProps) {
  return (
    <fieldset style={{ border: 0, margin: "0 0 16px", padding: 0 }}>
      <legend style={{ fontWeight: 700, marginBottom: 8 }}>
        1. Bạn muốn hỏi về lĩnh vực nào?
      </legend>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }} role="group" aria-label="Chọn lĩnh vực bốc quẻ">
        {FORTUNE_CATEGORIES.map((category) => {
          const count = counts[category];
          return (
            <button
              key={category}
              type="button"
              className="chip chip--red"
              aria-pressed={selected === category}
              disabled={disabled}
              onClick={() => onSelect(category)}
              title={count === 0 ? "Nhóm này chưa có quẻ đã kiểm định" : `${count} quẻ đã kiểm định`}
            >
              {CATEGORY_LABELS[category]}
              <span aria-label={`${count} quẻ đã kiểm định`}>({count})</span>
            </button>
          );
        })}
      </div>
      <p className="small muted" style={{ marginTop: 8, marginBottom: 0 }}>
        Số trong ngoặc là số quẻ đã kiểm định của nhóm. Nhóm chưa có quẻ thì
        nút bốc quẻ sẽ tắt.
      </p>
    </fieldset>
  );
}

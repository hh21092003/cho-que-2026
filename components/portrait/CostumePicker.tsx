"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import type { Costume, PortraitGender } from "@/lib/costumes";
import { getCostumePreviewPath } from "@/lib/costumes";

interface Props {
  costumes: Costume[];
  gender: PortraitGender;
  onGenderChange: (gender: PortraitGender) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  disabled?: boolean;
}

const SHORT_TITLES: Record<PortraitGender, Record<string, string>> = {
  female: {
    VF01: "Áo Tấc",
    VF02: "Áo Nhật Bình",
    VF03: "Ngũ Thân Tay Chẽn",
  },
  male: {
    VF01: "Áo Tấc",
    VF02: "Lễ phục Cung đình",
    VF03: "Ngũ Thân Tay Chẽn",
  },
};

const SHORT_SUBTITLES: Record<PortraitGender, Record<string, string>> = {
  female: {
    VF01: "Đại lễ phục nữ",
    VF02: "Lễ phục cung đình",
    VF03: "Thường phục nữ",
  },
  male: {
    VF01: "Đại lễ phục nam",
    VF02: "Hoàng gia Triều Nguyễn",
    VF03: "Thường phục nam",
  },
};

const DISPLAY_FULL_TITLE: Record<PortraitGender, Record<string, string>> = {
  female: {
    VF01: "Áo Tấc (Bản Nữ)",
    VF02: "Áo Nhật Bình (Bản Nữ)",
    VF03: "Áo Ngũ Thân Tay Chẽn (Bản Nữ)",
  },
  male: {
    VF01: "Áo Tấc (Bản Nam)",
    VF02: "Lễ phục Cung đình Triều Nguyễn (Bản Nam)",
    VF03: "Áo Ngũ Thân Tay Chẽn (Bản Nam)",
  },
};

const CONCISE_HIGHLIGHT: Record<PortraitGender, Record<string, string>> = {
  female: {
    VF01: "Áo ngũ thân cổ đứng, ống tay rộng thụng trang trọng thời Nguyễn.",
    VF02: "Áo đối khâm cổ chữ nhật, tay phối dải ngũ sắc cung đình triều Nguyễn.",
    VF03: "Áo ngũ thân dáng suông, ống tay gọn thanh lịch thời Nguyễn – đầu thế kỷ XX.",
  },
  male: {
    VF01: "Đại lễ phục ngũ thân nam cổ đứng, tay thụng rộng kèm khăn đóng trang nghiêm.",
    VF02: "Lễ phục gấm son hoàng kim họa tiết đoàn phụng, viền ngũ sắc phong cách cung đình.",
    VF03: "Áo ngũ thân nam dáng suông thanh nhã, tay chẽn gọn gàng kèm khăn đóng truyền thống.",
  },
};

/**
 * Chọn phiên bản Nam / Nữ và 1 trong 3 mẫu cổ phục Việt Nam bằng ảnh màu chất lượng cao.
 * Ảnh cổ phục đang chọn được dùng trực tiếp làm ảnh tham chiếu trang phục có màu cho AI.
 */
export default function CostumePicker({
  costumes,
  gender,
  onGenderChange,
  selectedId,
  onSelect,
  disabled = false,
}: Props) {
  const selected = costumes.find((c) => c.id === selectedId) ?? null;

  return (
    <div>
      {/* Bộ chuyển phiên bản Nữ / Nam */}
      <div className="gender-switch" role="group" aria-label="Chọn phiên bản trang phục Nam hoặc Nữ">
        <button
          type="button"
          className={`gender-switch__btn ${gender === "female" ? "gender-switch__btn--active" : ""}`}
          aria-pressed={gender === "female"}
          disabled={disabled}
          onClick={() => onGenderChange("female")}
        >
          Phiên bản Nữ
        </button>
        <button
          type="button"
          className={`gender-switch__btn ${gender === "male" ? "gender-switch__btn--active" : ""}`}
          aria-pressed={gender === "male"}
          disabled={disabled}
          onClick={() => onGenderChange("male")}
        >
          Phiên bản Nam
        </button>
      </div>

      <div
        role="radiogroup"
        aria-label="Chọn mẫu cổ phục Việt Nam"
        className="costume-grid"
      >
        {costumes.map((c) => {
          const isSelected = selectedId === c.id;
          const imgSrc = getCostumePreviewPath(c.id, gender);
          const shortName = SHORT_TITLES[gender][c.id] || c.name;
          const shortSub = SHORT_SUBTITLES[gender][c.id] || c.period || "";
          return (
            <button
              key={`${c.id}-${gender}`}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${DISPLAY_FULL_TITLE[gender][c.id] || c.name}`}
              disabled={disabled}
              onClick={() => onSelect(c.id)}
              className="costume-card"
            >
              <div className="costume-card__media">
                <Image
                  src={imgSrc}
                  alt={`Cổ phục ${DISPLAY_FULL_TITLE[gender][c.id] || c.name}`}
                  fill
                  sizes="(max-width: 600px) 50vw, 384px"
                  unoptimized
                  className="costume-card__img"
                />
                {isSelected ? (
                  <span className="costume-card__badge" aria-hidden="true">
                    <Check size={14} strokeWidth={2.8} />
                  </span>
                ) : null}
              </div>
              <div className="costume-card__body">
                <span className="costume-card__name">{shortName}</span>
                <span className="costume-card__period">{shortSub}</span>
              </div>
            </button>
          );
        })}
      </div>

      {selected ? (
        <div className="costume-info" aria-live="polite">
          <div className="costume-info__head">
            <span className="costume-info__title">
              {DISPLAY_FULL_TITLE[gender][selected.id] || selected.name}
            </span>
            {selected.period ? (
              <span className="costume-info__period">{selected.period}</span>
            ) : null}
          </div>

          <p className="costume-info__brief">
            {CONCISE_HIGHLIGHT[gender][selected.id] || selected.summary}
          </p>
        </div>
      ) : null}
    </div>
  );
}

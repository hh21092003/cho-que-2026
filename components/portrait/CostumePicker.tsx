/**
 * components/portrait/CostumePicker.tsx (M6 - tich hop G02).
 * Hien thi dung du lieu Gemini ban giao: summary, period, historicalSources,
 * referenceImages (label + license + link, khong nhung anh truc tiep),
 * disclaimer. Mau dang chon mo rong chi tiet; mau chua chon chi tom tat.
 */

import type { Costume } from "@/lib/costumes";
import { VF02_CREDIT } from "@/lib/costumes";

interface Props {
  costumes: Costume[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  disabled?: boolean;
}

export default function CostumePicker({ costumes, selectedId, onSelect, disabled }: Props) {
  return (
    <div role="radiogroup" aria-label="Chon mau co phuc" style={{ display: "grid", gap: 12 }}>
      {costumes.map((c) => {
        const selected = selectedId === c.id;
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onSelect(c.id)}
            style={{
              display: "block",
              textAlign: "left",
              padding: 12,
              borderRadius: 12,
              border: selected ? "2px solid #173F89" : "1px solid #E8E2D7",
              background: selected ? "#EDF2FB" : "#FFFFFF",
              cursor: disabled ? "not-allowed" : "pointer",
              fontFamily: "inherit",
              width: "100%",
              color: "#20232B",
            }}
          >
            <span style={{ display: "block", fontWeight: 700, color: "#173F89", fontSize: 16 }}>
              {c.id} - {c.name}
            </span>
            {c.period ? (
              <span style={{ display: "block", marginTop: 2, fontSize: 13, color: "#6B7280" }}>
                {c.period}
              </span>
            ) : null}
            <span style={{ display: "block", marginTop: 4, fontSize: 14, lineHeight: 1.5 }}>
              {c.summary || "Mo ta dang cho ban giao."}
            </span>

            {selected ? (
              <span style={{ display: "block", marginTop: 10, fontSize: 13, lineHeight: 1.6 }}>
                {c.historicalSources && c.historicalSources.length > 0 ? (
                  <span style={{ display: "block", marginTop: 6 }}>
                    <strong>Nguồn tư liệu:</strong>
                    {c.historicalSources.map((s) => (
                      <span key={s.url} style={{ display: "block" }}>
                        <a href={s.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                          {s.title}
                        </a>
                      </span>
                    ))}
                  </span>
                ) : null}
                {c.referenceImages && c.referenceImages.length > 0 ? (
                  <span style={{ display: "block", marginTop: 6 }}>
                    <strong>Ảnh tham chiếu:</strong>
                    {c.referenceImages.map((r) => (
                      <span key={r.fileUrl} style={{ display: "block" }}>
                        <a href={r.fileUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                          {r.label}
                        </a>{" "}
                        ({r.license})
                        {r.attributionText ? (
                          <span style={{ display: "block", marginTop: 2, fontSize: 12, color: "#6B7280" }}>
                            {r.attributionText}
                          </span>
                        ) : null}
                      </span>
                    ))}
                    {c.id === "VF02" && !c.referenceImages.some((r) => r.attributionText) ? (
                      <span style={{ display: "block", marginTop: 4, fontSize: 12, color: "#6B7280" }}>
                        {VF02_CREDIT}
                      </span>
                    ) : null}
                  </span>
                ) : null}
                {c.disclaimer ? (
                  <span style={{ display: "block", marginTop: 6, fontSize: 12, color: "#6B7280", fontStyle: "italic" }}>
                    {c.disclaimer}
                  </span>
                ) : null}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

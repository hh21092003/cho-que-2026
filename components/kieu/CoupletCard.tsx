import type { Couplet } from "@/lib/validation";

interface CoupletCardProps {
  couplet: Couplet;
}

/**
 * Thẻ câu đối: vế trên ở PHẢI, vế dưới ở TRÁI (theo Master Plan v1.0,
 * áp dụng cả cho hiển thị web và ảnh PNG xuất ra).
 * Mỗi vế gồm chữ Hán, âm Hán Việt và dịch nghĩa.
 */
export function CoupletCard({ couplet }: CoupletCardProps) {
  return (
    <article className="card card--red" aria-label="Câu đối tặng kèm">
      <h2 style={{ color: "var(--heritage-red)" }}>Câu đối tặng bạn</h2>
      <div style={{ display: "flex", gap: 12 }}>
        {/* Vế dưới hiển thị ở cột trái. */}
        <section style={{ flex: 1, textAlign: "center" }} aria-label="Vế dưới">
          <p className="small muted" style={{ marginBottom: 4 }}>
            Vế dưới
          </p>
          <p className="han" style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
            {couplet.lowerHan}
          </p>
          <p style={{ marginBottom: 4 }}>
            <em>{couplet.lowerHanViet}</em>
          </p>
          <p className="small" style={{ marginBottom: 0 }}>
            {couplet.lowerMeaning}
          </p>
        </section>
        {/* Vế trên hiển thị ở cột phải. */}
        <section style={{ flex: 1, textAlign: "center" }} aria-label="Vế trên">
          <p className="small muted" style={{ marginBottom: 4 }}>
            Vế trên
          </p>
          <p className="han" style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
            {couplet.upperHan}
          </p>
          <p style={{ marginBottom: 4 }}>
            <em>{couplet.upperHanViet}</em>
          </p>
          <p className="small" style={{ marginBottom: 0 }}>
            {couplet.upperMeaning}
          </p>
        </section>
      </div>
      <p className="small muted" style={{ marginTop: 12, marginBottom: 0 }}>
        Nguồn câu đối: {couplet.attribution}
      </p>
    </article>
  );
}

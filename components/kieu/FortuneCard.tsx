import type { Fortune } from "@/lib/validation";
import { CATEGORY_LABELS } from "@/lib/validation";

interface FortuneCardProps {
  fortune: Fortune;
  displayName?: string;
}

/** Thẻ quẻ: thơ Kiều + nguồn + luận giải + lời khuyên + chữ tặng. */
export function FortuneCard({ fortune, displayName }: FortuneCardProps) {
  return (
    <article className="card card--red" aria-label={`Quẻ ${fortune.title}`}>
      <p className="small muted" style={{ marginBottom: 4 }}>
        {CATEGORY_LABELS[fortune.category]} - Quẻ {fortune.id}
      </p>
      <h2 style={{ color: "var(--heritage-red)" }}>{fortune.title}</h2>
      {displayName ? (
        <p>
          Gửi bạn <strong>{displayName}</strong>, đây là quẻ tuyển chọn dành cho bạn.
        </p>
      ) : null}

      <blockquote
        style={{
          margin: "12px 0",
          padding: "12px 16px",
          borderLeft: "4px solid var(--heritage-red)",
          background: "var(--heritage-red-soft)",
          borderRadius: "0 var(--radius-sm) var(--radius-sm) 0",
        }}
      >
        <p className="font-display" style={{ fontSize: 18, fontStyle: "italic", marginBottom: 4 }}>
          {fortune.poem[0]}
        </p>
        <p className="font-display" style={{ fontSize: 18, fontStyle: "italic", marginBottom: 0 }}>
          {fortune.poem[1]}
        </p>
      </blockquote>
      <p className="small muted">
        Nguồn: {fortune.source.edition}, {fortune.source.lines}.{" "}
        <a href={fortune.source.url} target="_blank" rel="noreferrer">
          Xem ấn bản nguồn
        </a>
      </p>

      <h3>Luận giải</h3>
      <p>{fortune.explanation}</p>

      <h3>Lời khuyên</h3>
      <p>{fortune.advice}</p>

      <h3>Chữ tặng</h3>
      <p style={{ marginBottom: 0 }}>
        <span className="han" style={{ fontSize: 32, color: "var(--heritage-red)" }}>
          {fortune.luckyCharacter.han}
        </span>{" "}
        <strong>{fortune.luckyCharacter.hanViet}</strong> - {fortune.luckyCharacter.meaning}
      </p>
    </article>
  );
}

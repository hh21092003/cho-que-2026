import type { Fortune } from "@/lib/validation";
import { CATEGORY_LABELS } from "@/lib/validation";

interface FortuneCardProps {
  fortune: Fortune;
  displayName?: string;
}

/** Thẻ quẻ Kiều: tiêu đề, thơ lục bát trang trọng, luận giải & lời khuyên. */
export function FortuneCard({ fortune, displayName }: FortuneCardProps) {
  return (
    <article className="fortune-sheet" aria-label={`Quẻ ${fortune.title}`}>
      <div className="fortune-sheet__meta" style={{ justifyContent: "center" }}>
        <span>{CATEGORY_LABELS[fortune.category]}</span>
      </div>

      {displayName ? (
        <p className="fortune-sheet__dedication" style={{ textAlign: "center" }}>
          Dành tặng <strong>{displayName}</strong>
        </p>
      ) : null}

      <h1 className="font-display fortune-sheet__title">{fortune.title}</h1>

      <blockquote className="poem-frame" aria-label="Hai câu thơ Kiều">
        <p className="poem-frame__line">{fortune.poem[0]}</p>
        <p className="poem-frame__line">{fortune.poem[1]}</p>
      </blockquote>

      <div className="fortune-divider" aria-hidden="true">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
          <path d="M5 0L10 5L5 10L0 5Z" />
        </svg>
      </div>

      <div className="fortune-reading">
        <section>
          <h2 className="fortune-block__heading">Luận giải</h2>
          <p className="fortune-block__body">{fortune.explanation}</p>
        </section>

        <section>
          <h2 className="fortune-block__heading">Lời khuyên</h2>
          <p className="fortune-block__body">{fortune.advice}</p>
        </section>
      </div>
    </article>
  );
}

import type { Couplet, LuckyCharacter } from "@/lib/validation";

interface CoupletCardProps {
  couplet: Couplet;
  luckyCharacter?: LuckyCharacter;
}

/**
 * Thẻ Chữ tặng (Đại tự) & Câu đối Hán Việt:
 * - Chữ Hán đại tự trình bày trang trọng trong khung ô vuông đỏ son.
 * - Hai vế câu đối viết dọc cân đối: Vế trên ở PHẢI, Vế dưới ở TRÁI.
 */
export function CoupletCard({ couplet, luckyCharacter }: CoupletCardProps) {
  const lowerChars = Array.from(couplet.lowerHan.replace(/\s+/g, ""));
  const upperChars = Array.from(couplet.upperHan.replace(/\s+/g, ""));

  return (
    <article className="couplet-sheet" aria-label="Chữ tặng và câu đối Hán Việt">
      {luckyCharacter ? (
        <section className="dai-tu" aria-label={`Chữ tặng ${luckyCharacter.hanViet}`}>
          <p className="dai-tu__eyebrow">Chữ tặng đầu xuân</p>
          <div className="dai-tu__plaque">
            <span className="dai-tu__glyph" lang="zh-Hant">
              {luckyCharacter.han}
            </span>
          </div>
          <p className="dai-tu__hanviet">{luckyCharacter.hanViet}</p>
          <p className="dai-tu__meaning">{luckyCharacter.meaning}</p>
        </section>
      ) : null}

      <p
        className="dai-tu__eyebrow"
        style={{ textAlign: "center", marginBottom: 14 }}
      >
        Câu đối Hán Việt tặng bạn
      </p>

      <div className="couplet-grid">
        {/* Vế dưới đặt bên TRÁI theo chuẩn câu đối truyền thống */}
        <section className="couplet-col" aria-label="Vế dưới">
          <p className="couplet-col__label">Vế dưới</p>
          <div className="couplet-scroll" lang="zh-Hant" aria-label={couplet.lowerHan}>
            {lowerChars.map((ch, idx) => (
              <span key={`lower-${idx}`} className="couplet-scroll__char">
                {ch}
              </span>
            ))}
          </div>
          <p className="couplet-col__hanviet">{couplet.lowerHanViet}</p>
          <p className="couplet-col__meaning">{couplet.lowerMeaning}</p>
        </section>

        {/* Vế trên đặt bên PHẢI theo chuẩn câu đối truyền thống */}
        <section className="couplet-col" aria-label="Vế trên">
          <p className="couplet-col__label">Vế trên</p>
          <div className="couplet-scroll" lang="zh-Hant" aria-label={couplet.upperHan}>
            {upperChars.map((ch, idx) => (
              <span key={`upper-${idx}`} className="couplet-scroll__char">
                {ch}
              </span>
            ))}
          </div>
          <p className="couplet-col__hanviet">{couplet.upperHanViet}</p>
          <p className="couplet-col__meaning">{couplet.upperMeaning}</p>
        </section>
      </div>
    </article>
  );
}

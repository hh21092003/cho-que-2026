import Link from "next/link";
import { Sparkles, Shirt, ArrowRight } from "lucide-react";

/** Trang chu: 2 tab/module Loc Kieu va Viet Phuc (M1 scaffold, M2/M3 lam noi dung module). */

export default function HomePage() {
  return (
    <div className="container">
      <section className="center" style={{ padding: "40px 0 24px" }}>
        <p className="small" style={{ color: "var(--heritage-red)", fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>
          THĂNG LONG HERITAGE AI
        </p>
        <h1 className="font-display" style={{ fontSize: 36 }}>
          Chợ Quê 2026
        </h1>
        <p className="muted" style={{ maxWidth: 480, margin: "0 auto" }}>
          Bạn chọn một trải nghiệm di sản: bốc một quẻ Kiều, hay khoác lên mình cổ phục Việt Nam.
        </p>
      </section>

      <section style={{ display: "grid", gap: 16 }}>
        <article className="card card--red">
          <h2 style={{ color: "var(--heritage-red)" }}>
            <Sparkles size={20} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 8 }} />
            Lộc Kiều
          </h2>
          <p className="muted">
            Chọn lĩnh vực bạn quan tâm, bốc một quẻ tuyển chọn từ Truyện Kiều, nhận luận giải
            và câu đối chữ Hán tặng riêng cho bạn.
          </p>
          <Link className="btn btn--red" href="/boi-kieu">
            Bốc quẻ ngay <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </article>

        <article className="card card--blue">
          <h2 style={{ color: "var(--heritage-blue)" }}>
            <Shirt size={20} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 8 }} />
            Việt Phục
          </h2>
          <p className="muted">
            Chọn áo Tấc, Nhật Bình hay ngũ thân tay chẽn, chụp hoặc tải ảnh chân dung của bạn
            để AI tạo ảnh cổ phục chân thực.
          </p>
          <Link className="btn btn--blue" href="/co-phuc">
            Hóa thân ngay <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </article>
      </section>
    </div>
  );
}

import Link from "next/link";
import { Sparkles, Shirt } from "lucide-react";

/** Shared header/footer dung chung cho /boi-kieu va /co-phuc (M1).
 *  Wordmark "CHỢ QUÊ 2026" la TAM - logo chinh thuc chua co (Master Plan v1.0). */

export function SiteHeader() {
  return (
    <header style={{ background: "var(--white)", borderBottom: "1px solid var(--border)" }}>
      <div className="pattern-band" aria-hidden="true" />
      <div className="container" style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 12, paddingBottom: 12 }}>
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "baseline", gap: 8 }}>
          <span className="font-display" style={{ fontSize: 22, fontWeight: 700, color: "var(--heritage-red)", letterSpacing: 1 }}>
            CHỢ QUÊ
          </span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--heritage-blue)" }}>2026</span>
        </Link>
        <nav style={{ marginLeft: "auto", display: "flex", gap: 8 }} aria-label="Dieu huong chinh">
          <Link className="chip chip--red" href="/boi-kieu">
            <Sparkles size={16} aria-hidden="true" /> Lộc Kiều
          </Link>
          <Link className="chip chip--blue" href="/co-phuc">
            <Shirt size={16} aria-hidden="true" /> Việt Phục
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer style={{ marginTop: 48, background: "var(--white)", borderTop: "1px solid var(--border)" }}>
      <div className="container" style={{ paddingTop: 24, paddingBottom: 32 }}>
        <p className="font-display" style={{ fontSize: 18, marginBottom: 4 }}>
          CHỢ QUÊ 2026
        </p>
        <p className="small muted" style={{ marginBottom: 4 }}>
          Thăng Long Heritage AI - Di sản Việt, trải nghiệm cùng bạn.
        </p>
        <p className="small muted" style={{ marginBottom: 0 }}>
          Lộc Kiều chỉ mang tính tham khảo, không phán quyết tương lai.
        </p>
      </div>
      <div className="pattern-band pattern-band--blue" aria-hidden="true" />
    </footer>
  );
}

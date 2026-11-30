"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScrollText, Shirt } from "lucide-react";

/**
 * SiteChrome — Cấu trúc ứng dụng sự kiện tối giản gồm:
 * 1. Header sự kiện nhỏ gọn (dải họa tiết Việt Nam + nhận diện CHỢ QUÊ 2026)
 * 2. Thanh chuyển 2 tab Lộc Kiều (/boi-kieu) và Việt Phục (/co-phuc)
 * 3. Footer tối giản giữ nguyên dòng lưu ý bắt buộc của ban tổ chức.
 */

export function SiteHeader() {
  const pathname = usePathname();
  const isKieu = pathname === "/boi-kieu" || pathname === "/";
  const isVietPhuc = pathname === "/co-phuc";

  return (
    <header className="site-header">
      {/* Dải họa tiết hình học Việt Nam tối giản (tiết chế, lấy cảm hứng hoa văn kỷ hà Đông Sơn) */}
      <div
        className={`heritage-trim ${isVietPhuc ? "heritage-trim--blue" : "heritage-trim--red"}`}
        aria-hidden="true"
      />
      <div className="container site-header__inner">
        <div className="site-brand">
          <Link href="/boi-kieu" className="site-brand__link" aria-label="CHỢ QUÊ 2026 — Trang trải nghiệm Lộc Kiều">
            <span className="site-brand__seal" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <rect x="1.5" y="1.5" width="21" height="21" rx="4" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M12 5.2L15.6 12L12 18.8L8.4 12L12 5.2Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <circle cx="12" cy="12" r="1.8" fill="currentColor" />
              </svg>
            </span>
            <span className="site-brand__wordmark">
              <span className="font-display site-brand__title">CHỢ QUÊ</span>
              <span className="site-brand__year">2026</span>
            </span>
          </Link>
          <span className="site-brand__sub">TICES - Thang Long Heritage AI</span>
        </div>

        <nav className="app-tabs" aria-label="Chọn trải nghiệm">
          <Link
            href="/boi-kieu"
            className={`app-tab app-tab--red ${isKieu ? "app-tab--active" : ""}`}
            aria-current={isKieu ? "page" : undefined}
          >
            <ScrollText size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>Lộc Kiều</span>
          </Link>
          <Link
            href="/co-phuc"
            className={`app-tab app-tab--blue ${isVietPhuc ? "app-tab--active" : ""}`}
            aria-current={isVietPhuc ? "page" : undefined}
          >
            <Shirt size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>Việt Phục</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p className="site-footer__note">
          <strong>CHỢ QUÊ 2026</strong>
          <span className="site-footer__dot" aria-hidden="true">·</span>
          TICES - Thang Long Heritage AI
        </p>
      </div>
    </footer>
  );
}

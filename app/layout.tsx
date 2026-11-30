import type { Metadata, Viewport } from "next";
import { Noto_Serif, Noto_Serif_Display } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { SiteHeader, SiteFooter } from "@/components/shared/SiteChrome";

const svnGilroy = localFont({
  src: [
    {
      path: "../public/fonts/SVN-Gilroy-Medium.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/SVN-Gilroy-Medium.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/SVN-Gilroy-SemiBold.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/SVN-Gilroy-SemiBold.otf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-body-next",
  display: "swap",
});

const notoSerif = Noto_Serif({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif-next",
  display: "swap",
});

const notoSerifDisplay = Noto_Serif_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-display-next",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CHỢ QUÊ 2026 — Lộc Kiều & Việt Phục",
  description:
    "Ứng dụng trải nghiệm sự kiện CHỢ QUÊ 2026: gieo quẻ Lộc Kiều nhận câu đối chữ Hán và hóa thân cổ phục Việt Nam bằng AI.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F8F5EE",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      className={`${svnGilroy.variable} ${notoSerif.variable} ${notoSerifDisplay.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Bỏ qua đến nội dung chính
        </a>
        <div className="app-shell">
          <SiteHeader />
          <main id="main-content" className="app-main">
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}

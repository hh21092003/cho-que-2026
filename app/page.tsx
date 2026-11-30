import { redirect } from "next/navigation";

/**
 * Route mặc định "/" chuyển thẳng sang trải nghiệm Lộc Kiều (/boi-kieu).
 * Không có trang giới thiệu trung gian hay hero section.
 */
export default function HomePage() {
  redirect("/boi-kieu");
}

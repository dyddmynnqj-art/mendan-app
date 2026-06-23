import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "面談スケジューラー",
  description: "AIが保護者の希望を解析して自動で面談日程を割り当てます",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  );
}

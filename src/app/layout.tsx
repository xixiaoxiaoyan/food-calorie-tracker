import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kcal - 智能热量管理",
  description: "AI 驱动的热量与体重管理",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Kcal",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#F2F2F7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="antialiased">
      <body className="min-h-screen bg-[#F2F2F7] flex flex-col">
        {children}
      </body>
    </html>
  );
}

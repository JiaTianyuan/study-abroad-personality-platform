import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ROAMTYPE — Study-Abroad Personality",
  description:
    "An entertainment-first look at how you operate before, during, and after studying abroad.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-kr",
  display: "swap",
});

const notoSerifKr = Noto_Serif_KR({
  subsets: ["latin"],
  weight: ["500", "600", "700", "900"],
  variable: "--font-serif-kr",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RE:LEGEND ZERO — 세종대왕 · 충무공 이순신 · 정조대왕 | 조선 3D 역사 RPG",
  description:
    "세종대왕, 충무공 이순신, 정조대왕 3대 위인 챕터와 장영실·정인지·나대용·권율·유성룡·정약용·박제가 등 조선의 위인들을 3D 월드에서 만나는 인터랙티브 역사 RPG.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#161412",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${notoSansKr.variable} ${notoSerifKr.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}

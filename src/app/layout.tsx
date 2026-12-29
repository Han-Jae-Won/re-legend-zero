import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RE:LEGEND ZERO — 5대 역사 위인 회귀 3D RPG",
  description:
    "세종대왕·충무공 이순신·정조대왕·광개토대왕·유관순 열사로 회귀하여 5개 고유 3D 역사 월드, 시그니처 미니게임 5종, 147개 한국어 신경망 성우 음성과 2026 나비효과 엔딩을 체험하는 3D 역사 RPG.",
  manifest: "./manifest.json",
  icons: {
    icon: "./images/app-icon.svg",
    apple: "./images/app-icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "RE:LEGEND ZERO",
  },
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
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Serif+KR:wght@500;600;700;900&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

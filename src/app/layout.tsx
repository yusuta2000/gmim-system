import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { NoticeHost } from "@/components/design-system/notice";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  // No weight list: the variable face, so the 450 text weight renders as drawn, not synthesized (ADR-0012 madde 3).
});

// Runs before first paint: applies the saved theme so a dark choice never flashes light.
// Browser UI (scrollbars, form controls) follows the CSS color-scheme that .dark sets. The meta
// only says both schemes exist; it is not changed here, because React hydrates <head> and would
// add a second meta next to a changed one.
const themeScript = `try{document.documentElement.classList.toggle("dark",localStorage.getItem("gmim_theme")==="dark")}catch(e){}`;

// Android: the on-screen keyboard shrinks the layout instead of covering it. iOS ignores this and covers it; the shell's
// keyboard hook (keyboard-inset.ts) lifts the fixed bottom surfaces there. viewport-fit=cover draws under the notch and
// the home indicator; every edge surface pads by env(safe-area-inset-*) (ADR-0009).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "İTÜ DF Ar.Gör Portalı",
  description: "İTÜ Denizcilik Fakültesi Araştırma Görevlisi Yönetim Sistemi — görev dağıtımı, puan takibi, sınav gözetmenliği ve haftalık program yönetimi (GMİM & DUİM).",
  keywords: ["İTÜ", "Denizcilik Fakültesi", "GMİM", "DUİM", "Araştırma Görevlisi", "Yönetim Sistemi"],
  authors: [{ name: "İTÜ Denizcilik Fakültesi" }],
  openGraph: {
    title: "İTÜ DF Ar.Gör Portalı",
    description: "İTÜ Denizcilik Fakültesi Araştırma Görevlisi Yönetim Sistemi",
    siteName: "İTÜ DF Ar.Gör Portalı",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "İTÜ DF Ar.Gör Portalı",
    description: "İTÜ Denizcilik Fakültesi Araştırma Görevlisi Yönetim Sistemi",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${inter.variable} font-sans antialiased bg-background text-foreground`}
      >
        {children}
        <NoticeHost />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

// Runs before first paint: applies the saved theme so a dark choice never flashes light.
// The meta tells the browser which scheme its own UI (scrollbars, form controls) should use.
const themeScript = `try{var d=localStorage.getItem("gmim_theme")==="dark";document.documentElement.classList.toggle("dark",d);document.querySelector('meta[name="color-scheme"]').content=d?"dark":"light"}catch(e){}`;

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
        <Toaster />
      </body>
    </html>
  );
}

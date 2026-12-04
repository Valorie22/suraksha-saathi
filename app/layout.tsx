import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Noto_Sans, Noto_Sans_Devanagari, Noto_Sans_Tamil } from "next/font/google";

// Clear, friendly fonts that render Hindi and Tamil correctly on every phone (self-hosted at build time).
const latin = Noto_Sans({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--font-latin", display: "swap" });
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["400", "600", "700", "800"], variable: "--font-deva", display: "swap" });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], weight: ["400", "600", "700", "800"], variable: "--font-tamil", display: "swap" });
import { LangProvider } from "@/components/LangProvider";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = {
  title: "Suraksha Saathi – scam safety friend",
  description: "Voice-first help against phone and UPI scams, in Hindi, English and Tamil.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b3d91",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi" className={`${latin.variable} ${deva.variable} ${tamil.variable}`}>
      <body>
        <LangProvider>
          <Shell>{children}</Shell>
        </LangProvider>
      </body>
    </html>
  );
}

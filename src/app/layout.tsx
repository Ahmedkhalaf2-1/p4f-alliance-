import type { Metadata, Viewport } from "next";
import { Cairo, Exo_2, Inter, Manrope } from "next/font/google";
import "./globals.css";

// Heavy forward-italic esports face for the hero, stats and event titles.
const exo = Exo_2({ variable: "--font-exo", weight: ["700", "800", "900"], style: ["italic", "normal"], subsets: ["latin"], display: "swap" });
// Headings and UI.
const manrope = Manrope({ variable: "--font-manrope", weight: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext", "cyrillic"], display: "swap" });
// Body + nicknames: extra subsets so Vietnamese, Cyrillic … render in one face; CJK falls back to system fonts.
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext", "cyrillic", "vietnamese", "greek"], display: "swap" });
const cairo = Cairo({ variable: "--font-arabic", subsets: ["arabic", "latin"], weight: ["400", "600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "P4F Play4Fun · Lands of Jail", template: "%s · P4F Play4Fun" },
  description: "Home of [P4F] Play4Fun in Lands of Jail: members, gift codes, event guides, rankings and more.",
};

export const viewport: Viewport = {
  themeColor: "#030C12",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${exo.variable} ${manrope.variable} ${inter.variable} ${cairo.variable} antialiased`}>
      <body className="min-h-dvh bg-bg">{children}</body>
    </html>
  );
}

// The <html> shell shared by both root layouts, (en) and (es). Two root layouts so each page ships its own lang.
import type { Metadata } from "next";
import { Big_Shoulders, Overpass } from "next/font/google";
import { content, type Lang } from "@/content/copy";
import { SITE } from "@/content/site";
import "./globals.css";

const display = Big_Shoulders({ variable: "--font-display", subsets: ["latin"], adjustFontFallback: false });
const body = Overpass({ variable: "--font-body", subsets: ["latin"] });

export function pageMetadata(lang: Lang): Metadata {
  const { title, description } = content[lang].meta;
  const url = lang === "en" ? "/" : "/es";
  return {
    metadataBase: new URL(SITE),
    title,
    description,
    alternates: { canonical: url, languages: { en: "/", es: "/es" } },
    openGraph: { type: "website", url, title, description, siteName: "Manuel Cerón", locale: lang === "en" ? "en_US" : "es_EC",
      images: [{ url: "/img/og.png", width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description },
  };
}

// Hides the hero copy before the first paint so the GSAP intro does not flash the finished page first.
const INTRO = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("data-intro","")`;

export function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

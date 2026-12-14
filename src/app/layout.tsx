import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { portfolio } from "@/data/portfolio";
import { MotionProvider } from "@/components/motion-provider";

const bodyFont = localFont({
  src: "./fonts/geist-latin.woff2",
  variable: "--font-body",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: portfolio.metadata.title,
  description: portfolio.metadata.description,
  applicationName: "Developer Portfolio",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg" },
  openGraph: {
    title: portfolio.metadata.title,
    description: portfolio.metadata.description,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: portfolio.metadata.title,
    description: portfolio.metadata.description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${geistMono.variable} h-full`}
    >
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

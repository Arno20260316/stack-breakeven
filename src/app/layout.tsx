import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://stackbreakeven.com"),
  title: {
    default: "StackBreakEven — Cloud & AI Infra Break-Even Atlas",
    template: "%s | StackBreakEven",
  },
  description:
    "Deterministic cost modeling and migration break-even atlas for cloud egress shocks, Auth MAU cliffs, serverless vs always-on compute, and vector database footprints.",
  openGraph: {
    type: "website",
    siteName: "StackBreakEven",
    url: "https://stackbreakeven.com",
    title: "StackBreakEven — Cloud & AI Infra Break-Even Atlas",
    description:
      "Verified TypeScript billing models exposing hidden cloud bill assassins and exact migration crossover points.",
  },
  twitter: {
    card: "summary_large_image",
    title: "StackBreakEven — Cloud & AI Infra Break-Even Atlas",
    description:
      "Deterministic TypeScript billing models exposing egress shocks, Auth MAU cliffs, and serverless vs always-on crossovers.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/20 selection:text-emerald-200">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}

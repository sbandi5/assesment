import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { RootProviders } from "@/src/providers";
import { SkipNavigation } from "@/src/components";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ledgerly | Tax workspace",
  description: "An AI-assisted tax operations workspace for modern firms.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <RootProviders>
          <SkipNavigation />
          <AppShell>{children}</AppShell>
        </RootProviders>
      </body>
    </html>
  );
}

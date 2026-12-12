import "./globals.css";
import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { TopNav } from "@/components/nav/top-nav";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Addison Adult League",
  description: "Up to date league schedule, standings and playoffs",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-dvh font-sans">
        <Suspense fallback={<div className="h-16 bg-neutral-900" />}>
          <TopNav />
        </Suspense>
        <main className="mx-auto max-w-[85rem] px-4 pt-10 pb-16 sm:px-6 sm:pt-12 lg:px-8">{children}</main>
      </body>
    </html>
  );
}

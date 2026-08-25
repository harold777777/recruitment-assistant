import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import AppHeader from "@/components/AppHeader";
import Sidebar from "@/components/Sidebar";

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
  title: {
    default: "Recruitment AI",
    template: "%s | Recruitment AI",
  },
  description:
    "Assistant intelligent pour l'analyse et le matching de candidatures.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f7f8fa]">
        <Sidebar />

        <div className="min-h-screen lg:pl-64">
          <AppHeader />

          <div className="min-h-screen">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
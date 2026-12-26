import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import AuthGate from "./AuthGate";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mes dépenses",
  description: "Suivi des revenus et des dépenses",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr" translate="no" data-theme="night">
      <body
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <Toaster/>
     <div className="flex justify-center items-start min-h-screen py-5">
      <AuthGate>{children}</AuthGate>
      </div>
    </body>
    </html>
  );
}

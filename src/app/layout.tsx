import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LaunchGate — Founder GTM Geo-Compliance Workbench",
  description:
    "Pre-launch adversarial geo-compliance red-teaming across EU, UK, and US frameworks with mandatory human adjudication and SHA-256 sign-off.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#09090B] text-[#F4F4F5] antialiased selection:bg-white/20 selection:text-[#F4F4F5]">
        {children}
      </body>
    </html>
  );
}

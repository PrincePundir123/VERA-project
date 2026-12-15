import type { Metadata } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LaunchGate — Founder GTM Geo-Compliance Red-Teamer",
  description:
    "Pre-launch adversarial geo-compliance red-teaming across EU, UK, and US marketing & privacy laws with mandatory human adjudication and SHA-256 cryptographic sign-off.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#060608] text-[#FAFAFA] antialiased selection:bg-[#38BDF8]/25 selection:text-[#FAFAFA]">
        {children}
      </body>
    </html>
  );
}

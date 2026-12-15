import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "LaunchGate",
  description: "Founder GTM Geo-Compliance Red-Teamer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

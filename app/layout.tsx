import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rustam Ali — Digital Marketing Portfolio",
  description:
    "Explore nine original concept projects in Rustam Ali’s interactive 3D exhibition, from a Bollywood campaign to a fragrance analytics plan.",
};
export const viewport: Viewport = { themeColor: "#08090b", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "XploreWithAman AI Studio", description: "AI documentary production studio" };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}

import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: "RaidArmory — RAID: Shadow Legends Roster Builder",
  description: "Build and share your RAID: Shadow Legends champion roster. View champion stats, gear, and get AI team advice.",
  openGraph: {
    title: "RaidArmory",
    description: "Build and share your RAID: Shadow Legends champion roster.",
    type: "website",
    siteName: "RaidArmory",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-white">
        <Providers>
          <Navbar />
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Your Docs - Modern Team Documentation",
  description: "A modern team knowledge base for your internal documentation, product specs, support answers, meeting notes, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}

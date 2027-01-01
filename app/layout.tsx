import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CINERA — Stories that stay with you",
  description: "A cinematic home for the stories you love.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}

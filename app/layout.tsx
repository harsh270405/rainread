import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const figtree = localFont({
  variable: "--font-figtree",
  src: [
    { path: "./fonts/figtree-var.woff2", weight: "300 900", style: "normal" },
    {
      path: "./fonts/figtree-italic-var.woff2",
      weight: "300 900",
      style: "italic",
    },
  ],
});
const bricolage = localFont({
  variable: "--font-bricolage",
  src: [
    {
      path: "./fonts/bricolage-grotesque-var.woff2",
      weight: "200 800",
      style: "normal",
    },
  ],
});

export const metadata: Metadata = {
  title: "RainRead",
  description:
    "Talk about your favourite book with Darwin, a friend who has read every page.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}

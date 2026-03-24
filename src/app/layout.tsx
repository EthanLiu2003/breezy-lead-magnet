import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Free Communication Toolkit | Breezy",
  description:
    "Get your personalized phone scripts, follow-up templates, and review request messages — free. Built for solo service professionals.",
  metadataBase: new URL("https://breezy-lead-magnet.vercel.app"),
  openGraph: {
    title: "Free Communication Toolkit | Breezy",
    description:
      "Get your personalized phone scripts, follow-up templates, and review request messages — free.",
    type: "website",
    url: "https://breezy-lead-magnet.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Communication Toolkit | Breezy",
    description:
      "Get your personalized phone scripts, follow-up templates, and review request messages — free.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

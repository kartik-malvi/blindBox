import type { Metadata } from "next";
import localFont from "next/font/local";
import { appConfig } from "@/lib/config";
import "@/app/globals.css";

const displayFont = localFont({
  src: "../fonts/BebasNeue-Regular.ttf",
  variable: "--font-display",
  display: "swap"
});

const bodyFont = localFont({
  src: [
    {
      path: "../fonts/DMSans-Regular.ttf",
      weight: "400",
      style: "normal"
    },
    {
      path: "../fonts/DMSans-Medium.ttf",
      weight: "500",
      style: "normal"
    },
    {
      path: "../fonts/DMSans-Bold.ttf",
      weight: "700",
      style: "normal"
    }
  ],
  variable: "--font-body",
  display: "swap"
});

export const metadata: Metadata = {
  title: appConfig.name,
  description:
    "A Shopline blind box commerce experience with fixed collectible picks, weighted random reveals, and transaction-safe inventory assignment."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className="bg-ink text-white" lang="en">
      <body className={`${displayFont.variable} ${bodyFont.variable} font-body antialiased`}>
        {children}
      </body>
    </html>
  );
}

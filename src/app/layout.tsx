import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "DBL Courier Services | Transport & Logistics",
  description: "Pan-India transport, courier booking and shipment tracking."
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
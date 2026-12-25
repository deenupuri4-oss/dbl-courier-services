import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
title: "DBL Courier Services | Transport & Logistics",
description:
"Pan-India transport, courier booking and shipment tracking.",
verification: {
google: "Sl_9nf34EuL5QjvwVcOW6BEvAy5g_w99FOkc0A12UrM",
},
};

export default function RootLayout({
children,
}: Readonly<{ children: React.ReactNode }>) {
return (
<html lang="en">
<body>{children}</body>
</html>
);
}

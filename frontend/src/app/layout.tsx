import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "School360",
  description: "Illuminate Your World - School360 Portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body style={{ margin: 0, backgroundColor: "#0d141d", color: "#ffffff" }}>
        {children}
      </body>
    </html>
  );
}

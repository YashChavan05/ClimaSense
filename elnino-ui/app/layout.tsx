import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./components/Navbar";

export const metadata: Metadata = {
  title: "El Niño AI Dashboard",
  description: "ML & Deep Learning Analysis of El Niño / La Niña Patterns",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0a0f1e] text-slate-200 antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  );
}

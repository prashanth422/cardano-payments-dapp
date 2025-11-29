import "../styles/globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NeuraNodePay - Cardano dApp",
  description: "A Cardano-native fintech dApp built with Next.js + Lucid + Blockfrost",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className + " app-root"}>
        <Header />
        <main className="app-container">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

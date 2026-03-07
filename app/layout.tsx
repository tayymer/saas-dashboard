import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Saas Dashboard",
  description: "Saas API Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-950 text-white`}>
        <nav className="border-b border-gray-800 px-8 py-4 flex gap-6">
          <Link href="/" className="text-blue-400 hover:text-blue-300">Ana Sayfa</Link>
          <Link href="/users" className="text-blue-400 hover:text-blue-300">Kullanıcılar</Link>
          <Link href="/about" className="text-blue-400 hover:text-blue-300">Hakkında</Link>
          <Link href="/dashboard" className="text-blue-400 hover:text-blue-300">Dashboard</Link>
          <Link href="/login" className="text-blue-400 hover:text-blue-300">Giriş Yap</Link>
          <Link href="/register" className="text-blue-400 hover:text-blue-300">Kayıt Ol</Link>
        </nav>
        <main>
          {children}
        </main>
      </body>
    </html>
  );
}
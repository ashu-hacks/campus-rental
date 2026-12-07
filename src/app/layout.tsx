import type { Metadata } from 'next';
// Google Fonts ko optimize karke load karne ke liye Next.js ke built-in tools
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

// 1. Primary Font: Headings, buttons aur normal text ke liye
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta', // CSS variable jise globals.css mein use karenge
});

// 2. Monospace Font: Roll numbers (2500030296) aur QR short codes (48A9K2) ke liye
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'KLX — Campus Marketplace',
  description: 'Peer-to-peer rental and buy/sell marketplace for KL University',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // Dono font variables ko poore HTML document par available kara rahe hain
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      {/* bg-surface (#FAF9F6 warm off-white) aur font-sans default set kar diya */}
      <body className="min-h-screen bg-surface text-zinc-900 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
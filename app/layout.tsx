import type { Metadata, Viewport } from 'next';
import { Prompt } from 'next/font/google';
import './globals.css';

const prompt = Prompt({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'STVC New Year Treats Mobile',
  description: 'ระบบรับคำสั่งจองและคำนวณยอดชำระสินค้าเบเกอรี่เทศกาลปีใหม่',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className={`${prompt.className} overflow-x-hidden bg-stone-100 text-stone-900 antialiased`}>
        {children}
      </body>
    </html>
  );
}
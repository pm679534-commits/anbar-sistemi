import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin', 'cyrillic'] });

export const metadata: Metadata = {
  title: 'StockFlow - Управление складом',
  description: 'Профессиональная система управления многоскладским инвентарём с AI-аналитикой',
  keywords: 'склад, управление запасами, инвентаризация, ERP, складской учёт',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

import { Manrope } from 'next/font/google';
import './admin.css';

const manrope = Manrope({ subsets: ['latin', 'cyrillic'], variable: '--font' });

export const metadata = {
  title: { default: 'Boshqaruv paneli | OAK', template: '%s | OAK boshqaruv paneli' },
  robots: { index: false, follow: false },
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz" className={manrope.variable}>
      {/* Brauzer kengaytmalari (ColorZilla va b.) <body> ga atribut qo'shadi. Faqat shu tegning atributlariga ta'sir qiladi */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

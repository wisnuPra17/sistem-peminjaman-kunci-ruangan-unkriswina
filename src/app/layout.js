import { Plus_Jakarta_Sans, Inter } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: 'Sistem Peminjaman Kunci Ruangan Kampus | UNKRISWINA Sumba',
  description:
    'Aplikasi Sistem Informasi Peminjaman dan Pengembalian Kunci Ruangan Kampus Universitas Kristen Wira Wacana Sumba.',
    icons : {
      icon : '/src/app/icon.png', 
    }
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

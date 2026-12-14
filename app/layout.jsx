import './globals.css';
import { Syne, Space_Mono } from 'next/font/google';

// Syne Black 800 — il "monumento": wordmark, cifra-anno, titoli evento.
// Space Mono — il "terminale": UI, label, coordinate, body. NatGeo × terminale.
const display = Syne({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const mono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-ui',
  display: 'swap',
});

export const metadata = {
  title: 'Civilia — la macchina della simultaneità',
  description:
    'La storia per tagli sincronici: cosa accadeva ovunque nello stesso istante. Un mappamondo, non una timeline.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="it" className={`${display.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}

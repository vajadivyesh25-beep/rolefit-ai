import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Red_Hat_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

const redHatMono = Red_Hat_Mono({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-red-hat-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'RoleFit AI — Resume-to-JD Gap Analyzer & Interview Prep',
  description:
    'Calibrate your resume against any job description with a match score, skill signals, bullet rewrites, and targeted interview questions.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${redHatMono.variable}`}>
      <body className="min-h-screen bg-surface text-on-surface font-body">
        {children}
      </body>
    </html>
  );
}

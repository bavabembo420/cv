import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Hiring Intake',
  description: 'Resume intake and ranking platform'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Council Governance Engine',
  description: 'Governance engine for councils and elders in a community',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50">{children}</body>
    </html>
  );
}

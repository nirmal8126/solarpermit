import type { Metadata } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'SolarPermit - Enterprise Solar Management',
  description: 'Manage solar permits and projects with ease',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import QueryProvider from '@/components/providers/QueryProvider';

export const metadata: Metadata = {
  title: 'Ebook – Learning Platform',
  description: 'Secure, modern ebook reading for students and institutions.',
  manifest: '/manifest.json',
  themeColor: '#F5A623',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                borderRadius: '12px',
                background: '#1A1710',
                color: '#F2F1EF',
                fontSize: '14px',
              },
              success: {
                iconTheme: { primary: '#F5A623', secondary: '#fff' },
              },
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}

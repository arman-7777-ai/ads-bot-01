import React from 'react';
import './globals.css';

export const metadata = {
  title: 'METAOS — Enterprise AI Operating System for Meta Ads & Shopify',
  description: 'Specialized operational workspace for media buyers and e-commerce merchants.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-pitch text-slate-100 antialiased selection:bg-brand-orange selection:text-white min-h-screen">
        {children}
      </body>
    </html>
  );
}

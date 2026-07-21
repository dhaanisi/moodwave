import type { Metadata } from 'next';
import React from 'react';
import Providers from '@/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'MoodWave — Music for Every Mood',
  description: 'Get the perfect Spotify playlist for your mood',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {/*
          Providers wraps the entire app so any component can call
          useSession() to access the authenticated Spotify session.
        */}
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}


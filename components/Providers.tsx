'use client';

/**
 * Providers.tsx
 *
 * A thin client component wrapper for NextAuth's SessionProvider.
 *
 * Why do we need this separate file?
 * app/layout.tsx is a React Server Component by default in Next.js App Router.
 * SessionProvider uses React Context internally, and Context requires a Client Component.
 * We can't add 'use client' to layout.tsx without making the entire layout client-side,
 * which defeats the purpose of the App Router's server-first model.
 *
 * Solution: This small wrapper component is marked 'use client' and only
 * wraps SessionProvider. layout.tsx imports it as a Server Component boundary.
 */

import { SessionProvider } from 'next-auth/react';
import type { Session } from 'next-auth';

interface ProvidersProps {
  children: React.ReactNode;
  session?: Session | null;
}

export default function Providers({ children, session }: ProvidersProps) {
  return (
    <SessionProvider session={session}>
      {children}
    </SessionProvider>
  );
}

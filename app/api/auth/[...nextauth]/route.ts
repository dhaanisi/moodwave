import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// ─────────────────────────────────────────────────────────
// NextAuth Route Handler
//
// This catch-all route handles all NextAuth endpoints:
//   /api/auth/signin   → shows the sign-in page
//   /api/auth/signout  → signs the user out
//   /api/auth/callback → Spotify redirects here after OAuth
//   /api/auth/session  → returns the current session JSON
//
// We import authOptions from lib/auth.ts so the same config
// is shared between this handler and getServerSession() calls
// in server-side code (e.g. the /api/playlist route).
// ─────────────────────────────────────────────────────────

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

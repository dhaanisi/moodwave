import type { NextAuthOptions } from "next-auth";
import SpotifyProvider from "next-auth/providers/spotify";
import { refreshAccessToken } from "@/lib/spotify";

// ─────────────────────────────────────────────────────────
// Spotify OAuth Scopes
//
// These determine what our app can do on behalf of the user.
// - user-read-email         → read the user's email (for profile display)
// - user-read-private       → read the user's subscription level
// - playlist-read-private   → read the user's private playlists
// - streaming               → control the Spotify player (Web Playback SDK)
// ─────────────────────────────────────────────────────────
const SPOTIFY_SCOPES = [
  "user-read-email",
  "user-read-private",
  "playlist-read-private",
  "streaming",
].join(" ");

// ─────────────────────────────────────────────────────────
// authOptions
//
// This is the central NextAuth configuration exported for
// use by both the NextAuth route handler AND any server-side
// code that calls getServerSession(authOptions).
// ─────────────────────────────────────────────────────────
export const authOptions: NextAuthOptions = {
  providers: [
    SpotifyProvider({
      clientId: process.env.SPOTIFY_CLIENT_ID!,
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: SPOTIFY_SCOPES,
        },
      },
    }),
  ],

  // Use the default NextAuth sign-in page.
  // When a user clicks "Sign in with Spotify" on the home page,
  // NextAuth redirects to /api/auth/signin, which shows the
  // Spotify OAuth consent screen. After approval, the user is
  // redirected back to the app.

  callbacks: {
    // ── JWT Callback ───────────────────────────────────────
    // Runs every time a JWT is created or updated.
    //
    // On initial sign-in: `account` is defined and contains
    //   the OAuth tokens from Spotify. We store them in the JWT.
    //
    // On subsequent requests: `account` is undefined and we
    //   check whether the access token has expired. If so, we
    //   use the refresh token to get a new one.
    async jwt({ token, account }) {
      // First-time sign-in — save the OAuth tokens
      if (account) {
        return {
          ...token,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          // Spotify returns expires_in as seconds from now
          expiresAt: Math.floor(Date.now() / 1000) + (account.expires_in as number),
        };
      }

      // Token hasn't expired yet — return it as-is
      if (token.expiresAt && Date.now() / 1000 < token.expiresAt) {
        return token;
      }

      // Token has expired — try to refresh it
      if (token.refreshToken) {
        try {
          const refreshed = await refreshAccessToken(token.refreshToken);
          return {
            ...token,
            accessToken: refreshed.access_token,
            expiresAt: Math.floor(Date.now() / 1000) + refreshed.expires_in,
            // Spotify may or may not return a new refresh token
            refreshToken: refreshed.refresh_token ?? token.refreshToken,
            // Clear any previous error
            error: undefined,
          };
        } catch (error) {
          console.error("[MoodWave] Failed to refresh access token:", error);
          return {
            ...token,
            error: "RefreshAccessTokenError" as const,
          };
        }
      }

      return token;
    },

    // ── Session Callback ─────────────────────────────────
    // Runs every time getSession() or getServerSession() is
    // called. We forward the access token and any error from
    // the JWT into the Session object so components and API
    // routes can access them.
    async session({ session, token }) {
      session.accessToken = token.accessToken as string | undefined;
      session.error = token.error as "RefreshAccessTokenError" | undefined;
      return session;
    },
  },

  // Store session data in an encrypted JWT cookie (no database needed)
  session: {
    strategy: "jwt",
  },

  // Setting secret explicitly (NextAuth also reads NEXTAUTH_SECRET env var)
  secret: process.env.NEXTAUTH_SECRET,
};

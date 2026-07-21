import { NextAuthOptions } from "next-auth";
import SpotifyProvider from "next-auth/providers/spotify";
import { refreshAccessToken } from "@/lib/spotify";

// ─────────────────────────────────────────────────────────
// Spotify OAuth Scopes
//
// Each scope grants specific access to the user's Spotify data.
// We request the minimum needed for MoodWave's features.
// ─────────────────────────────────────────────────────────
const scopes = [
  "user-read-email",         // Read user's email address
  "user-read-private",       // Read subscription level (free/premium)
  "playlist-read-private",   // Read private playlists
  "playlist-modify-public",  // Create/edit public playlists (for save feature later)
  "playlist-modify-private", // Create/edit private playlists
  "user-top-read",           // Read user's top tracks/artists (for personalised seeds)
  "user-read-recently-played", // Read recently played tracks
].join(" "); // Spotify expects space-separated scopes in the authorization URL

const LOGIN_URL = `https://accounts.spotify.com/authorize?scope=${encodeURIComponent(scopes)}`;

export const authOptions: NextAuthOptions = {
  providers: [
    SpotifyProvider({
      clientId: process.env.SPOTIFY_CLIENT_ID ?? "",
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET ?? "",
      authorization: LOGIN_URL,
    }),
  ],

  callbacks: {
    // ──────────────────────────────────────────────────────
    // jwt callback — runs every time a JWT is created or
    // accessed. This is where we persist and refresh tokens.
    // ──────────────────────────────────────────────────────
    async jwt({ token, account }) {
      // Case 1: Initial sign-in — `account` is only defined here.
      // Store everything from the OAuth response into the JWT.
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        // Spotify returns `expires_at` as a Unix timestamp in seconds
        token.expiresAt = account.expires_at;
        return token;
      }

      // Case 2: Token is still valid — return it unchanged
      const nowInSeconds = Math.floor(Date.now() / 1000);
      const isExpired = token.expiresAt && nowInSeconds >= token.expiresAt;

      if (!isExpired) {
        return token;
      }

      // Case 3: Token has expired — attempt to refresh it
      console.log("[MoodWave] Spotify token expired, refreshing...");

      if (!token.refreshToken) {
        console.error("[MoodWave] No refresh token available");
        return { ...token, error: "RefreshAccessTokenError" as const };
      }

      try {
        const refreshed = await refreshAccessToken(token.refreshToken);

        console.log("[MoodWave] Token refreshed successfully");

        return {
          ...token,
          accessToken: refreshed.access_token,
          // If Spotify issues a new refresh token, use it; otherwise keep the old one
          refreshToken: refreshed.refresh_token ?? token.refreshToken,
          // Calculate new expiry: current time + expires_in (seconds)
          expiresAt: Math.floor(Date.now() / 1000) + refreshed.expires_in,
          error: undefined, // Clear any previous error
        };
      } catch (error) {
        console.error("[MoodWave] Token refresh failed:", error);
        // Signal to the client that re-authentication is required
        return { ...token, error: "RefreshAccessTokenError" as const };
      }
    },

    // ──────────────────────────────────────────────────────
    // session callback — shapes what the client-side
    // `useSession()` hook and `getServerSession()` return.
    // We expose accessToken and any error to the frontend.
    // ──────────────────────────────────────────────────────
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.error = token.error;
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};

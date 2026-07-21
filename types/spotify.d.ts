// ─────────────────────────────────────────────────────────
// Spotify Web API response types
// ─────────────────────────────────────────────────────────

/** A single image object returned by Spotify (e.g. album art) */
export interface SpotifyImage {
  url: string;
  height: number | null;
  width: number | null;
}

/** A simplified artist object */
export interface SpotifyArtist {
  id: string;
  name: string;
}

/** An album object (we only need name + images for display) */
export interface SpotifyAlbum {
  id: string;
  name: string;
  images: SpotifyImage[];
}

/** A single track from the Spotify API */
export interface SpotifyTrack {
  id: string;
  name: string;
  artists: SpotifyArtist[];
  album: SpotifyAlbum;
  /** 30-second preview MP3 URL. Can be null if Spotify doesn't provide one. */
  preview_url: string | null;
  /** Spotify URI for opening in the Spotify app e.g. "spotify:track:abc123" */
  uri: string;
  duration_ms: number;
  explicit: boolean;
}

/** Top-level response from GET /v1/recommendations */
export interface SpotifyRecommendationsResponse {
  tracks: SpotifyTrack[];
}

/** Response from the Spotify token refresh endpoint */
export interface SpotifyRefreshTokenResponse {
  access_token: string;
  token_type: string;
  scope: string;
  expires_in: number;
  /** Only returned on first auth, not on refresh */
  refresh_token?: string;
}

// ─────────────────────────────────────────────────────────
// Extend NextAuth's built-in types so TypeScript knows
// that our session and JWT token carry Spotify fields.
// Without this, writing `session.accessToken` would error.
// ─────────────────────────────────────────────────────────

declare module "next-auth" {
  interface Session {
    /** Spotify OAuth access token — injected in auth.ts session callback */
    accessToken?: string;
    /** Set to true if the token refresh failed */
    error?: "RefreshAccessTokenError";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    /** Unix timestamp (seconds) when the access token expires */
    expiresAt?: number;
    error?: "RefreshAccessTokenError";
  }
}

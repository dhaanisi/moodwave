import type {
  SpotifyRecommendationsResponse,
  SpotifyRefreshTokenResponse,
  SpotifyTrack,
} from "@/types/spotify";

// ─────────────────────────────────────────────────────────
// Mood → Spotify Audio Feature Parameters
//
// Spotify's /v1/recommendations API accepts audio feature
// "targets" to steer the recommendations toward a sound.
// Each mood maps to a set of these numeric parameters.
// ─────────────────────────────────────────────────────────

interface SpotifyMoodParams {
  /** Comma-separated genre seeds (max 5 total across all seed types) */
  seed_genres: string;
  /** 0.0–1.0 — musical positiveness. High = happy, cheerful */
  target_valence: number;
  /** 0.0–1.0 — intensity and activity. High = fast, loud, noisy */
  target_energy: number;
  /** 0.0–1.0 — rhythmic stability and beat regularity */
  target_danceability: number;
  /** 0.0–1.0 — acoustic vs electronic. High = more acoustic */
  target_acousticness: number;
  /** How many tracks to return */
  limit: number;
}

export const MOOD_TO_SPOTIFY_PARAMS: Record<string, SpotifyMoodParams> = {
  Happy: {
    seed_genres: "pop,happy,dance",
    target_valence: 0.85,
    target_energy: 0.75,
    target_danceability: 0.75,
    target_acousticness: 0.2,
    limit: 10,
  },
  Sad: {
    seed_genres: "sad,blues,singer-songwriter",
    target_valence: 0.15,
    target_energy: 0.25,
    target_danceability: 0.3,
    target_acousticness: 0.7,
    limit: 10,
  },
  Energetic: {
    seed_genres: "work-out,electronic,dance",
    target_valence: 0.7,
    target_energy: 0.95,
    target_danceability: 0.85,
    target_acousticness: 0.05,
    limit: 10,
  },
  Calm: {
    seed_genres: "ambient,chill,acoustic",
    target_valence: 0.5,
    target_energy: 0.2,
    target_danceability: 0.3,
    target_acousticness: 0.8,
    limit: 10,
  },
  Romantic: {
    seed_genres: "romance,soul,r-n-b",
    target_valence: 0.65,
    target_energy: 0.4,
    target_danceability: 0.5,
    target_acousticness: 0.5,
    limit: 10,
  },
  Focused: {
    seed_genres: "study,classical,piano",
    target_valence: 0.4,
    target_energy: 0.3,
    target_danceability: 0.2,
    target_acousticness: 0.75,
    limit: 10,
  },
};

// ─────────────────────────────────────────────────────────
// getRecommendations
//
// Calls the Spotify Recommendations endpoint with the
// audio features corresponding to the selected mood.
//
// Spotify API docs:
// https://developer.spotify.com/documentation/web-api/reference/get-recommendations
// ─────────────────────────────────────────────────────────

export async function getRecommendations(
  accessToken: string,
  mood: string
): Promise<SpotifyTrack[]> {
  // Fall back to Happy params if an unknown mood is passed
  const params = MOOD_TO_SPOTIFY_PARAMS[mood] ?? MOOD_TO_SPOTIFY_PARAMS["Happy"];

  // Build query string from the mood params object
  const queryString = new URLSearchParams(
    Object.entries(params).map(([k, v]) => [k, String(v)])
  ).toString();

  const response = await fetch(
    `https://api.spotify.com/v1/recommendations?${queryString}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      // Don't cache — we want fresh recommendations every time
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Spotify API error: ${response.status} ${response.statusText} — ${errorBody}`
    );
  }

  const data: SpotifyRecommendationsResponse = await response.json();
  return data.tracks;
}

// ─────────────────────────────────────────────────────────
// refreshAccessToken
//
// Spotify access tokens expire after 3600 seconds (1 hour).
// This function uses the stored refresh token to request a
// new access token without requiring the user to log in again.
//
// The request is a form-encoded POST to Spotify's token endpoint,
// authenticated via HTTP Basic Auth using the app's client credentials.
// ─────────────────────────────────────────────────────────

export async function refreshAccessToken(
  refreshToken: string
): Promise<SpotifyRefreshTokenResponse> {
  // Spotify requires credentials as Base64-encoded "clientId:clientSecret"
  const credentials = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Token refresh failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<SpotifyRefreshTokenResponse>;
}

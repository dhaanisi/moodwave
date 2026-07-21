import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getRecommendations } from "@/lib/spotify";

export async function POST(request: Request) {
  // ── Step 1: Authenticate ───────────────────────────────
  // getServerSession reads the encrypted session cookie and
  // returns the session object (including accessToken).
  // This runs ONLY on the server — the token never touches the browser.
  const session = await getServerSession(authOptions);

  if (!session || !session.accessToken) {
    return NextResponse.json(
      { error: "Not authenticated. Please sign in with Spotify." },
      { status: 401 }
    );
  }

  // ── Step 2: Check for token refresh errors ─────────────
  // If the token expired AND the refresh failed (e.g. user
  // revoked app permissions in Spotify settings), we tell
  // the frontend to prompt the user to sign in again.
  if (session.error === "RefreshAccessTokenError") {
    return NextResponse.json(
      { error: "RefreshAccessTokenError" },
      { status: 401 }
    );
  }

  // ── Step 3: Parse mood from request body ───────────────
  let mood: string;
  try {
    const body = await request.json();
    mood = body.mood ?? "Happy";
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  // ── Step 4: Fetch real recommendations from Spotify ────
  try {
    const spotifyTracks = await getRecommendations(session.accessToken, mood);

    // ── Step 5: Transform to the shape our UI expects ───
    // PlaylistCard and SpotifyPlayer use: name, artist, image, preview_url, uri
    // We derive these from the richer SpotifyTrack object.
    const tracks = spotifyTracks.map((track) => ({
      id: track.id,
      name: track.name,
      // Join multiple artists with " & " e.g. "Drake & 21 Savage"
      artist: track.artists.map((a) => a.name).join(" & "),
      // Album art: Spotify returns 3 sizes (640px, 300px, 64px).
      // Index 1 (300px) is ideal for our playlist grid cards.
      image: track.album.images[1]?.url ?? track.album.images[0]?.url ?? "",
      // 30-second MP3 preview URL — can be null for some tracks
      preview_url: track.preview_url,
      // Spotify URI for deep-linking into the Spotify app
      uri: track.uri,
      // Album name for tooltip / expanded view later
      album: track.album.name,
      // Duration in milliseconds for display
      duration_ms: track.duration_ms,
      explicit: track.explicit,
    }));

    return NextResponse.json({ tracks });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[MoodWave] Spotify recommendations error:", message);
    return NextResponse.json(
      { error: `Failed to fetch recommendations: ${message}` },
      { status: 500 }
    );
  }
}

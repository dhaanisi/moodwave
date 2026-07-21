'use client';

import React, { useState } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import MoodSelector from '@/components/MoodSelector';
import PlaylistCard from '@/components/PlaylistCard';
import SpotifyPlayer from '@/components/SpotifyPlayer';
import './page.css';

// The shape we receive from our /api/playlist route
interface Track {
  id: string;
  name: string;
  artist: string;
  image: string;
  preview_url: string | null;
  uri: string;
  album: string;
  duration_ms: number;
  explicit: boolean;
}

export default function Home() {
  const { data: session, status } = useSession();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMoodSelect = async (mood: string) => {
    setSelectedMood(mood);
    setLoading(true);
    setError(null);
    setPlaylist([]);

    try {
      const response = await fetch('/api/playlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood }),
      });

      const data = await response.json();

      // If token expired and refresh failed, prompt re-login
      if (data.error === 'RefreshAccessTokenError') {
        setError('Your Spotify session expired. Please sign in again.');
        return;
      }

      if (!response.ok) {
        setError(data.error || 'Failed to fetch playlist. Please try again.');
        return;
      }

      setPlaylist(data.tracks || []);
    } catch (err) {
      setError('Something went wrong. Check your connection and try again.');
      console.error('Playlist fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ── Loading state (NextAuth is checking the session) ───
  if (status === 'loading') {
    return (
      <main className="main-container">
        <div className="loading">Checking your session...</div>
      </main>
    );
  }

  // ── Not signed in ──────────────────────────────────────
  if (status === 'unauthenticated') {
    return (
      <main className="main-container">
        <div className="header">
          <h1>🎵 MoodWave</h1>
          <p>Get the perfect Spotify playlist for your mood</p>
        </div>
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-icon">🎧</div>
            <h2>Connect your Spotify</h2>
            <p>Sign in with your Spotify account to get personalised recommendations based on your mood.</p>
            <button
              className="spotify-signin-btn"
              onClick={() => signIn('spotify')}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
              </svg>
              Sign in with Spotify
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ── Authenticated ──────────────────────────────────────
  return (
    <main className="main-container">
      <div className="header">
        <div className="header-content">
          <div>
            <h1>🎵 MoodWave</h1>
            <p>Get the perfect playlist for your mood</p>
          </div>
          {/* User info + sign out */}
          <div className="user-info">
            {session?.user?.image && (
              <img
                src={session.user.image}
                alt={session.user.name ?? 'User'}
                className="user-avatar"
              />
            )}
            <div className="user-details">
              <span className="user-name">{session?.user?.name}</span>
              <button
                className="signout-btn"
                onClick={() => signOut()}
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>

      <MoodSelector onMoodSelect={handleMoodSelect} />

      {/* Loading state */}
      {loading && (
        <div className="loading">
          <div className="loading-spinner" />
          Fetching your {selectedMood} playlist from Spotify...
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
          {error.includes('session expired') && (
            <button className="spotify-signin-btn small" onClick={() => signIn('spotify')}>
              Sign in again
            </button>
          )}
        </div>
      )}

      {/* Playlist grid */}
      {playlist.length > 0 && (
        <div className="playlist-section">
          <h2>Your {selectedMood} Playlist</h2>
          <p className="playlist-subtitle">{playlist.length} tracks from Spotify</p>
          <div className="playlist-grid">
            {playlist.map((track) => (
              <PlaylistCard key={track.id} track={track} />
            ))}
          </div>
        </div>
      )}

      {/* Player */}
      {playlist.length > 0 && <SpotifyPlayer playlist={playlist} />}
    </main>
  );
}

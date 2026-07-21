'use client';

import React, { useState } from 'react';
import MoodSelector from '@/components/MoodSelector';
import PlaylistCard from '@/components/PlaylistCard';
import SpotifyPlayer from '@/components/SpotifyPlayer';
import './page.css';

export default function Home() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [playlist, setPlaylist] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleMoodSelect = async (mood: string) => {
    setSelectedMood(mood);
    setLoading(true);
    try {
      const response = await fetch('/api/playlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood }),
      });
      const data = await response.json();
      setPlaylist(data.tracks || []);
    } catch (error) {
      console.error('Error fetching playlist:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main-container">
      <div className="header">
        <h1>🎵 MoodWave</h1>
        <p>Get the perfect playlist for your mood</p>
      </div>

      <MoodSelector onMoodSelect={handleMoodSelect} />

      {loading && <div className="loading">Loading your playlist...</div>}

      {playlist.length > 0 && (
        <div className="playlist-section">
          <h2>Your Playlist for {selectedMood}</h2>
          <div className="playlist-grid">
            {playlist.map((track, index) => (
              <PlaylistCard key={index} track={track} />
            ))}
          </div>
        </div>
      )}

      {playlist.length > 0 && <SpotifyPlayer playlist={playlist} />}
    </main>
  );
}

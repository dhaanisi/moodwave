'use client';

import React, { useState } from 'react';

interface Track {
  name: string;
  artist: string;
  image?: string;
  uri?: string;
}

interface SpotifyPlayerProps {
  playlist: Track[];
}

export default function SpotifyPlayer({ playlist }: SpotifyPlayerProps) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  const currentTrack = playlist[currentTrackIndex];

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % playlist.length);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + playlist.length) % playlist.length);
  };

  return (
    <div className="spotify-player">
      <div className="player-container">
        <h3>Now Playing</h3>
        {currentTrack && (
          <div className="now-playing">
            {currentTrack.image && (
              <img src={currentTrack.image} alt={currentTrack.name} className="player-image" />
            )}
            <div className="player-info">
              <h4>{currentTrack.name}</h4>
              <p>{currentTrack.artist}</p>
            </div>
          </div>
        )}
        <div className="player-controls">
          <button onClick={handlePrev} className="control-btn">
            ⏮️ Previous
          </button>
          <button onClick={handleNext} className="control-btn">
            Next ⏭️
          </button>
        </div>
        <div className="track-counter">
          {currentTrackIndex + 1} / {playlist.length}
        </div>
      </div>
    </div>
  );
}

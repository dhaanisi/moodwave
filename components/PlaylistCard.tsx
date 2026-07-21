'use client';

import React from 'react';

interface Track {
  name: string;
  artist: string;
  image?: string;
  uri?: string;
}

interface PlaylistCardProps {
  track: Track;
}

export default function PlaylistCard({ track }: PlaylistCardProps) {
  return (
    <div className="playlist-card">
      {track.image && (
        <img src={track.image} alt={track.name} className="track-image" />
      )}
      <div className="track-info">
        <h3 className="track-name">{track.name}</h3>
        <p className="track-artist">{track.artist}</p>
      </div>
    </div>
  );
}

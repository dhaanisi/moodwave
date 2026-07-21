'use client';

import React, { useState } from 'react';

interface MoodSelectorProps {
  onMoodSelect: (mood: string) => void;
}

const moods = [
  { name: 'Happy', emoji: '😊', color: '#FFD700' },
  { name: 'Sad', emoji: '😢', color: '#4169E1' },
  { name: 'Energetic', emoji: '🔥', color: '#FF4500' },
  { name: 'Calm', emoji: '😌', color: '#98FB98' },
  { name: 'Romantic', emoji: '💕', color: '#FF69B4' },
  { name: 'Focused', emoji: '🎯', color: '#8B7355' },
];

export default function MoodSelector({ onMoodSelect }: MoodSelectorProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  const handleMoodSelect = (moodName: string) => {
    setSelectedMood(moodName);
    onMoodSelect(moodName);
  };

  return (
    <div className="mood-selector">
      <h2>How are you feeling?</h2>
      <div className="mood-grid">
        {moods.map((mood) => (
          <button
            key={mood.name}
            className={`mood-button ${selectedMood === mood.name ? 'selected' : ''}`}
            onClick={() => handleMoodSelect(mood.name)}
            style={{
              borderColor: mood.color,
              backgroundColor: selectedMood === mood.name ? mood.color : 'transparent',
            }}
          >
            <span className="mood-emoji">{mood.emoji}</span>
            <span className="mood-name">{mood.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

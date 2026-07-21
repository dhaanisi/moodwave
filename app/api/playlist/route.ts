import { NextResponse } from 'next/server';

const moodPlaylists: Record<string, Array<{ name: string; artist: string; image: string }>> = {
  Happy: [
    { name: 'Happy', artist: 'Pharrell Williams', image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300' },
    { name: "Can't Stop the Feeling!", artist: 'Justin Timberlake', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300' },
    { name: 'Good as Hell', artist: 'Lizzo', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300' },
    { name: 'Uptown Funk', artist: 'Mark Ronson ft. Bruno Mars', image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300' },
  ],
  Sad: [
    { name: 'Someone Like You', artist: 'Adele', image: 'https://images.unsplash.com/photo-1483412033650-1015ddeb83d1?w=300' },
    { name: 'Fix You', artist: 'Coldplay', image: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=300' },
    { name: 'All of Me', artist: 'John Legend', image: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=300' },
    { name: 'The Night We Met', artist: 'Lord Huron', image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300' },
  ],
  Energetic: [
    { name: 'Blinding Lights', artist: 'The Weeknd', image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300' },
    { name: 'Eye of the Tiger', artist: 'Survivor', image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=300' },
    { name: 'Stronger', artist: 'Kanye West', image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=300' },
    { name: 'Don\'t Start Now', artist: 'Dua Lipa', image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300' },
  ],
  Calm: [
    { name: 'Weightless', artist: 'Marconi Union', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300' },
    { name: 'Sunflower', artist: 'Post Malone & Swae Lee', image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=300' },
    { name: 'Breathe', artist: 'Télépopmusik', image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=300' },
    { name: 'Riverside', artist: 'Agnes Obel', image: 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=300' },
  ],
  Romantic: [
    { name: 'Perfect', artist: 'Ed Sheeran', image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=300' },
    { name: 'Lover', artist: 'Taylor Swift', image: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=300' },
    { name: 'Make You Feel My Love', artist: 'Adele', image: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=300' },
    { name: 'At Last', artist: 'Etta James', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300' },
  ],
  Focused: [
    { name: 'Clair de Lune', artist: 'Claude Debussy', image: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=300' },
    { name: 'Time', artist: 'Hans Zimmer', image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300' },
    { name: 'Experience', artist: 'Ludovico Einaudi', image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300' },
    { name: 'Nuvole Bianche', artist: 'Ludovico Einaudi', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300' },
  ],
};

export async function POST(request: Request) {
  try {
    const { mood } = await request.json();
    const tracks = moodPlaylists[mood] || moodPlaylists['Happy'];
    return NextResponse.json({ tracks });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process request' }, { status: 400 });
  }
}

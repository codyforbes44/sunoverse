// Mock data for SunoVerse platform
export interface Track {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  coverUrl: string;
  audioUrl: string;
  duration: number;
  plays: number;
  likes: number;
  genre: string;
  mood: string;
  createdAt: string;
  isAI: boolean;
}

export interface Creator {
  id: string;
  name: string;
  avatarUrl: string;
  coverUrl: string;
  bio: string;
  followers: number;
  tracks: number;
  verified: boolean;
  genres: string[];
}

export interface Genre {
  id: string;
  name: string;
  coverUrl: string;
  color: string;
  trackCount: number;
}

export const genres: Genre[] = [
  { id: "1", name: "Electronic", coverUrl: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400", color: "from-neon-cyan/30 to-neon-purple/30", trackCount: 2453 },
  { id: "2", name: "Hip Hop", coverUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400", color: "from-neon-purple/30 to-neon-magenta/30", trackCount: 1876 },
  { id: "3", name: "Pop", coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400", color: "from-neon-magenta/30 to-neon-cyan/30", trackCount: 3201 },
  { id: "4", name: "Lo-Fi", coverUrl: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400", color: "from-neon-blue/30 to-neon-cyan/30", trackCount: 1543 },
  { id: "5", name: "Rock", coverUrl: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400", color: "from-destructive/30 to-neon-purple/30", trackCount: 987 },
  { id: "6", name: "Jazz", coverUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400", color: "from-amber-500/30 to-neon-purple/30", trackCount: 654 },
  { id: "7", name: "Classical", coverUrl: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400", color: "from-neon-cyan/30 to-emerald-500/30", trackCount: 432 },
  { id: "8", name: "Ambient", coverUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400", color: "from-neon-purple/30 to-neon-blue/30", trackCount: 876 },
];

export const creators: Creator[] = [
  {
    id: "1",
    name: "NeonWave",
    avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200",
    coverUrl: "https://images.unsplash.com/photo-1614854262318-831574f15f1f?w=800",
    bio: "Creating AI-powered electronic soundscapes",
    followers: 45230,
    tracks: 127,
    verified: true,
    genres: ["Electronic", "Ambient"],
  },
  {
    id: "2",
    name: "SynthDreamer",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
    coverUrl: "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=800",
    bio: "Exploring the boundaries of AI music",
    followers: 32100,
    tracks: 89,
    verified: true,
    genres: ["Pop", "Electronic"],
  },
  {
    id: "3",
    name: "ByteBeats",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
    coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800",
    bio: "Hip hop meets AI innovation",
    followers: 28900,
    tracks: 156,
    verified: true,
    genres: ["Hip Hop", "Lo-Fi"],
  },
  {
    id: "4",
    name: "PixelMelody",
    avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200",
    coverUrl: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800",
    bio: "Chiptune and retro vibes with modern AI",
    followers: 19500,
    tracks: 67,
    verified: false,
    genres: ["Electronic", "Pop"],
  },
  {
    id: "5",
    name: "CloudNine",
    avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200",
    coverUrl: "https://images.unsplash.com/photo-1557683316-973673baf926?w=800",
    bio: "Ambient journeys through AI imagination",
    followers: 15800,
    tracks: 234,
    verified: true,
    genres: ["Ambient", "Classical"],
  },
];

export const tracks: Track[] = [
  {
    id: "1",
    title: "Neon Dreams",
    artist: "NeonWave",
    artistId: "1",
    coverUrl: "https://images.unsplash.com/photo-1614854262318-831574f15f1f?w=400",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: 234,
    plays: 1250000,
    likes: 45000,
    genre: "Electronic",
    mood: "Energetic",
    createdAt: "2024-01-15",
    isAI: true,
  },
  {
    id: "2",
    title: "Digital Sunset",
    artist: "SynthDreamer",
    artistId: "2",
    coverUrl: "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=400",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: 198,
    plays: 890000,
    likes: 32000,
    genre: "Pop",
    mood: "Chill",
    createdAt: "2024-01-20",
    isAI: true,
  },
  {
    id: "3",
    title: "Midnight Code",
    artist: "ByteBeats",
    artistId: "3",
    coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: 267,
    plays: 720000,
    likes: 28000,
    genre: "Hip Hop",
    mood: "Dark",
    createdAt: "2024-01-22",
    isAI: true,
  },
  {
    id: "4",
    title: "Cyber Rain",
    artist: "NeonWave",
    artistId: "1",
    coverUrl: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    duration: 312,
    plays: 650000,
    likes: 24000,
    genre: "Ambient",
    mood: "Relaxed",
    createdAt: "2024-01-25",
    isAI: true,
  },
  {
    id: "5",
    title: "Electric Hearts",
    artist: "PixelMelody",
    artistId: "4",
    coverUrl: "https://images.unsplash.com/photo-1557683316-973673baf926?w=400",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    duration: 185,
    plays: 580000,
    likes: 21000,
    genre: "Electronic",
    mood: "Happy",
    createdAt: "2024-01-28",
    isAI: true,
  },
  {
    id: "6",
    title: "Starlight Protocol",
    artist: "CloudNine",
    artistId: "5",
    coverUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    duration: 428,
    plays: 420000,
    likes: 18000,
    genre: "Ambient",
    mood: "Dreamy",
    createdAt: "2024-02-01",
    isAI: true,
  },
  {
    id: "7",
    title: "Binary Love",
    artist: "SynthDreamer",
    artistId: "2",
    coverUrl: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    duration: 205,
    plays: 380000,
    likes: 15000,
    genre: "Pop",
    mood: "Romantic",
    createdAt: "2024-02-05",
    isAI: true,
  },
  {
    id: "8",
    title: "Neural Pathway",
    artist: "ByteBeats",
    artistId: "3",
    coverUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    duration: 289,
    plays: 340000,
    likes: 13000,
    genre: "Hip Hop",
    mood: "Intense",
    createdAt: "2024-02-08",
    isAI: true,
  },
];

export const moods = [
  { name: "Energetic", emoji: "⚡", color: "bg-neon-cyan/20" },
  { name: "Chill", emoji: "🌙", color: "bg-neon-purple/20" },
  { name: "Happy", emoji: "☀️", color: "bg-amber-500/20" },
  { name: "Dark", emoji: "🖤", color: "bg-slate-800/40" },
  { name: "Romantic", emoji: "💜", color: "bg-neon-magenta/20" },
  { name: "Dreamy", emoji: "✨", color: "bg-neon-blue/20" },
];

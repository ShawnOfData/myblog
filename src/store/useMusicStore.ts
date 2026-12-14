import { create } from "zustand";
import { playlist } from "@/data/music";

interface MusicState {
  isPlaying: boolean;
  trackIndex: number;
  volume: number;
  toggle: () => void;
  setPlaying: (playing: boolean) => void;
  next: () => void;
  prev: () => void;
  selectTrack: (index: number) => void;
  setVolume: (volume: number) => void;
}

export const useMusicStore = create<MusicState>((set) => ({
  isPlaying: false,
  trackIndex: 0,
  volume: 0.6,
  toggle: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setPlaying: (playing) => set({ isPlaying: playing }),
  next: () =>
    set((s) => ({ trackIndex: (s.trackIndex + 1) % playlist.length })),
  prev: () =>
    set((s) => ({
      trackIndex: (s.trackIndex - 1 + playlist.length) % playlist.length,
    })),
  selectTrack: (index) => set({ trackIndex: index, isPlaying: true }),
  setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
}));

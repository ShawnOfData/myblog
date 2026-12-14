"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";
import { playlist } from "@/data/music";
import { withBasePath } from "@/data/profile";
import { useMusicStore } from "@/store/useMusicStore";
import { AmbientSynth } from "@/lib/ambientSynth";

function EqualizerBars({ active }: { active: boolean }) {
  return (
    <span className="flex h-3 items-end gap-[2px]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full bg-emerald-700 ${active ? "eq-bar" : ""}`}
          style={{
            height: active ? "100%" : "35%",
            animationDelay: `${i * 0.18}s`,
          }}
        />
      ))}
    </span>
  );
}

export default function MusicPlayer() {
  const { isPlaying, trackIndex, volume, toggle, setPlaying, next, prev, selectTrack, setVolume } =
    useMusicStore();
  const [open, setOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<AmbientSynth | null>(null);
  const track = playlist[trackIndex] ?? playlist[0];

  // Drive the actual audio source (file-based <audio> or procedural synth)
  useEffect(() => {
    if (!synthRef.current) synthRef.current = new AmbientSynth();
    const synth = synthRef.current;
    const audio = audioRef.current;

    if (!isPlaying) {
      synth.stop();
      audio?.pause();
      return;
    }

    if (track.src) {
      synth.stop();
      if (audio) {
        const resolved = withBasePath(track.src);
        if (!audio.src.endsWith(resolved)) audio.src = resolved;
        audio.volume = volume;
        audio.play().catch(() => setPlaying(false));
      }
    } else {
      audio?.pause();
      void synth.start(volume);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, trackIndex]);

  useEffect(() => {
    synthRef.current?.setVolume(volume);
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => () => synthRef.current?.stop(), []);

  return (
    <div className="relative">
      <div className="flex items-center gap-1 rounded-full border border-[#E5E2DA] bg-white/90 py-1 pl-1 pr-2 shadow-sm backdrop-blur-md">
        <button
          type="button"
          onClick={toggle}
          aria-label={isPlaying ? "暂停音乐" : "播放音乐"}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-stone-900 text-white transition hover:bg-emerald-800"
        >
          {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="ml-[1px] h-3 w-3 fill-current" />}
        </button>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1.5 pl-1 text-xs text-stone-700"
        >
          <EqualizerBars active={isPlaying} />
          <span className="hidden max-w-[110px] truncate font-medium sm:inline">
            {track.title}
          </span>
          <ChevronDown className={`h-3 w-3 text-stone-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute right-0 top-10 z-40 w-64 rounded-2xl border border-[#E5E2DA] bg-white/95 p-3 shadow-xl backdrop-blur-md"
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`relative h-10 w-10 shrink-0 rounded-full bg-stone-900 ${isPlaying ? "animate-[spin_4s_linear_infinite]" : ""}`}
              >
                <span className="absolute inset-[13px] rounded-full bg-emerald-600" />
                <span className="absolute inset-[18px] rounded-full bg-stone-100" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-stone-900">{track.title}</div>
                <div className="truncate text-[11px] text-stone-500">{track.artist}</div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-center gap-3">
              <button type="button" onClick={prev} className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900" aria-label="上一首">
                <SkipBack className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={toggle}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900 text-white hover:bg-emerald-800"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-[1px] h-3.5 w-3.5 fill-current" />}
              </button>
              <button type="button" onClick={next} className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900" aria-label="下一首">
                <SkipForward className="h-3.5 w-3.5" />
              </button>
            </div>

            <label className="mt-3 flex items-center gap-2 text-stone-400">
              <Volume2 className="h-3.5 w-3.5 shrink-0" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="h-1 w-full cursor-pointer accent-emerald-700"
              />
            </label>

            {playlist.length > 1 && (
              <ul className="mt-3 max-h-32 space-y-0.5 overflow-y-auto border-t border-[#ECEAE3] pt-2">
                {playlist.map((t, i) => (
                  <li key={`${t.title}-${i}`}>
                    <button
                      type="button"
                      onClick={() => selectTrack(i)}
                      className={`w-full truncate rounded-md px-2 py-1 text-left text-[11px] ${
                        i === trackIndex ? "bg-[#F2F6F3] font-semibold text-stone-900" : "text-stone-600 hover:bg-stone-50"
                      }`}
                    >
                      {t.title} · {t.artist}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-2.5 text-[10px] leading-relaxed text-stone-400">
              主岛上的 3D 黑胶唱机同样可点击播放
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <audio ref={audioRef} onEnded={next} preload="none" className="hidden" />
    </div>
  );
}

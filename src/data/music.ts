/**
 * 音乐播放列表。
 * - src 为 null 时使用浏览器 WebAudio 实时合成的环境音乐（无版权、无需下载）。
 * - 如需播放自己的音乐：把 mp3 放到 public/music/ 下，再在此追加
 *   { title: "歌名", artist: "歌手", src: "/music/xxx.mp3" }。
 */
export interface MusicTrack {
  title: string;
  artist: string;
  src: string | null;
}

export const playlist: MusicTrack[] = [
  { title: "Isometric Ambient", artist: "WebAudio 实时合成", src: null },
];

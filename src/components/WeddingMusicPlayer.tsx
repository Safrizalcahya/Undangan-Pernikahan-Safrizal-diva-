import React from 'react';
import { Music, Pause, Play } from 'lucide-react';
import { getYouTubeSongLabel, ROMANTIC_SONGS } from '../lib/romanticAudio';
import { RomanticSongId } from '../types/wedding';

interface WeddingMusicPlayerProps {
  songId: RomanticSongId;
  youtubeUrl: string;
  isPlaying: boolean;
  lyricIndex: number;
  onTogglePlay: () => void;
}

export const WeddingMusicPlayer: React.FC<WeddingMusicPlayerProps> = ({
  songId,
  youtubeUrl,
  isPlaying,
  lyricIndex,
  onTogglePlay,
}) => {
  const isYouTube = songId === 'youtube';
  const ytMeta = getYouTubeSongLabel(youtubeUrl);
  const builtInSong =
    songId !== 'youtube' ? ROMANTIC_SONGS[songId] || ROMANTIC_SONGS.forever_begins : null;

  const songTitle = isYouTube ? ytMeta.title : builtInSong!.title;
  const activeLyric = isYouTube
    ? ytMeta.lyric
    : builtInSong!.lyrics[lyricIndex % builtInSong!.lyrics.length];

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
      {isPlaying && (
        <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-[#E5E2DC] rounded-lg px-3.5 h-10 max-w-xs shadow-sm">
          <Music className="w-3.5 h-3.5 text-[#9A7B4F] shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#1B3022] truncate">{songTitle}</p>
            <p className="text-[11px] italic text-[#56615A] truncate">{activeLyric}</p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? `Jeda lagu ${songTitle}` : `Putar lagu ${songTitle}`}
        className="h-10 px-3.5 inline-flex items-center gap-2 rounded-lg bg-[#1B3022] text-[#FAF9F6] text-xs font-medium shadow-md hover:bg-[#274230] transition-colors whitespace-nowrap shrink-0"
      >
        {isPlaying ? (
          <>
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Jeda Lagu</span>
          </>
        ) : (
          <>
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Putar Lagu</span>
          </>
        )}
      </button>
    </div>
  );
};

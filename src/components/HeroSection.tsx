import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Music,
  Pause,
  Play,
} from 'lucide-react';
import { PhotoSlot, WeddingInvitation } from '../types/wedding';
import { downloadWeddingCalendar } from '../lib/calendar';
import {
  extractYouTubeVideoId,
  getYouTubeSongLabel,
  ROMANTIC_SONGS,
} from '../lib/romanticAudio';

interface HeroSectionProps {
  invitation: WeddingInvitation;
  photos: Record<PhotoSlot, { url: string; caption: string; isCustom: boolean }>;
  guestTargetName: string | null;
  isPlayingMusic: boolean;
  lyricIndex: number;
  youtubeIframeRef: React.RefObject<HTMLIFrameElement | null>;
  onToggleMusic: () => void;
  onYouTubeIframeLoad: () => void;
}

interface CountdownValues {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeCountdown(isoString: string): CountdownValues {
  const target = new Date(isoString).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  invitation,
  photos,
  guestTargetName,
  isPlayingMusic,
  lyricIndex,
  youtubeIframeRef,
  onToggleMusic,
  onYouTubeIframeLoad,
}) => {
  const isYouTube = invitation.songId === 'youtube';
  const youtubeVideoId = useMemo(
    () => (isYouTube ? extractYouTubeVideoId(invitation.youtubeUrl) : null),
    [isYouTube, invitation.youtubeUrl]
  );
  const ytMeta = getYouTubeSongLabel(invitation.youtubeUrl);
  const builtInSong =
    invitation.songId !== 'youtube'
      ? ROMANTIC_SONGS[invitation.songId] || ROMANTIC_SONGS.forever_begins
      : null;

  const activeSongTitle = isYouTube ? ytMeta.title : builtInSong!.title;
  const activeLyric = isYouTube
    ? ytMeta.lyric
    : builtInSong!.lyrics[lyricIndex % builtInSong!.lyrics.length];

  const slides = useMemo(() => {
    const order: PhotoSlot[] = ['hero', 'gallery_1', 'gallery_2', 'gallery_3', 'gallery_4'];
    return order
      .map((slot) => ({
        slot,
        url: photos[slot]?.url || '',
        caption: photos[slot]?.caption || '',
      }))
      .filter((item) => Boolean(item.url));
  }, [photos]);

  const [countdown, setCountdown] = useState<CountdownValues>(() =>
    computeCountdown(invitation.weddingDateISO)
  );
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPausedSlideshow, setIsPausedSlideshow] = useState(false);
  const [failedSlots, setFailedSlots] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setFailedSlots({});
    setActiveSlide(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || isPausedSlideshow) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [slides.length, isPausedSlideshow]);

  useEffect(() => {
    setCountdown(computeCountdown(invitation.weddingDateISO));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(invitation.weddingDateISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [invitation.weddingDateISO]);

  const safeIndex = slides.length > 0 ? activeSlide % slides.length : 0;
  const currentSlide = slides[safeIndex];

  const handlePrevSlide = () => {
    if (slides.length <= 1) return;
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = () => {
    if (slides.length <= 1) return;
    setActiveSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <section id="beranda" className="border-b border-[#E5E2DC]">
      <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-20">
        {/* Split Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div className="space-y-6">
              {/* Unboxed typographic metadata kicker */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B6D5B] tracking-wide">
                <span>Undangan Pernikahan</span>
                <span aria-hidden="true">·</span>
                <span>{invitation.akadDateLabel || 'Segera'}</span>
                <span aria-hidden="true">·</span>
                <span>{invitation.akadVenueName || 'Lokasi Acara'}</span>
              </div>

              {guestTargetName && (
                <p className="text-sm text-[#56615A]">
                  Kepada Yth. Bapak/Ibu/Saudara/i{' '}
                  <span className="font-semibold text-[#1B3022]">{guestTargetName}</span>
                </p>
              )}

              <h1 className="font-editorial text-[clamp(2.75rem,5vw,4.5rem)] leading-[1.03] font-medium text-[#1B3022] [text-wrap:balance]">
                {invitation.groomNickname}{' '}
                <span className="italic font-normal text-[#9A7B4F]">&amp;</span>{' '}
                {invitation.brideNickname}
              </h1>

              <p className="text-[15px] leading-relaxed text-[#4B564F] max-w-[44ch]">
                Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Anda untuk
                hadir dan memberikan doa restu pada hari bahagia pernikahan kami.
              </p>

              {/* Romantic English Wedding Song Inline Bar + YouTube Player */}
              <div className="pt-3 border-t border-[#E5E2DC] space-y-3 max-w-[44ch]">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#1B3022]">
                      <Music className="w-3.5 h-3.5 text-[#9A7B4F] shrink-0" aria-hidden="true" />
                      <span className="truncate">{activeSongTitle}</span>
                    </div>
                    <p className="text-xs italic text-[#56615A] truncate mt-0.5">
                      &ldquo;{activeLyric}&rdquo;
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleMusic}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D4CFC5] bg-white hover:bg-[#F3F1EC] text-[#1B3022] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {isPlayingMusic ? (
                      <>
                        <Pause className="w-3 h-3" aria-hidden="true" />
                        <span>Jeda</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3" aria-hidden="true" />
                        <span>Putar Lagu</span>
                      </>
                    )}
                  </button>
                </div>

                {isYouTube && youtubeVideoId && (
                  <div className="rounded-xl overflow-hidden border border-[#E5E2DC] bg-black aspect-video w-full max-w-[320px]">
                    <iframe
                      ref={youtubeIframeRef}
                      title={activeSongTitle}
                      src={`https://www.youtube.com/embed/${youtubeVideoId}?enablejsapi=1&loop=1&playlist=${youtubeVideoId}&rel=0&modestbranding=1`}
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                      onLoad={onYouTubeIframeLoad}
                      className="w-full h-full border-0"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="pt-8 flex flex-wrap items-center gap-4">
              <a
                href="#ucapan"
                className="inline-flex items-center justify-center px-6 py-3 bg-[#1B3022] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#274230] transition-colors whitespace-nowrap shrink-0"
              >
                Konfirmasi Kehadiran
              </a>
              <button
                type="button"
                onClick={() => downloadWeddingCalendar(invitation)}
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#D4CFC5] bg-white text-[#1B3022] text-sm font-medium rounded-lg hover:bg-[#F3F1EC] transition-colors whitespace-nowrap shrink-0"
              >
                <CalendarPlus className="w-4 h-4 text-[#5B6D5B]" aria-hidden="true" />
                <span>Simpan Kalender</span>
              </button>
            </div>
          </div>

          {/* Interactive & Auto-Advancing Photo Slideshow */}
          <div className="lg:col-span-7">
            <div
              onMouseEnter={() => setIsPausedSlideshow(true)}
              onMouseLeave={() => setIsPausedSlideshow(false)}
              className="relative h-full min-h-[340px] lg:min-h-[480px] rounded-2xl overflow-hidden border border-[#E5E2DC] bg-[#ECE9E1]"
            >
              {slides.length > 0 ? (
                slides.map((slide, index) => {
                  const isActive = index === safeIndex;
                  const failed = failedSlots[slide.slot];
                  return (
                    <div
                      key={slide.slot}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                        isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                      }`}
                    >
                      {!failed ? (
                        <img
                          src={slide.url}
                          alt={
                            slide.caption ||
                            `Foto pernikahan ${invitation.groomNickname} dan ${invitation.brideNickname}`
                          }
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedSlots((prev) => ({ ...prev, [slide.slot]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#ECE9E1] text-[#56615A]">
                          <ImageOff className="w-8 h-8 mb-3 text-[#9A7B4F]" aria-hidden="true" />
                          <p className="font-editorial text-2xl text-[#1B3022]">
                            {invitation.groomNickname} &amp; {invitation.brideNickname}
                          </p>
                          <p className="text-xs mt-1">
                            Gunakan menu Edit Undangan untuk mengunggah foto Anda
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="w-full h-full min-h-[340px] flex flex-col items-center justify-center p-8 text-center bg-[#ECE9E1] text-[#56615A]">
                  <ImageOff className="w-8 h-8 mb-3 text-[#9A7B4F]" aria-hidden="true" />
                  <p className="font-editorial text-2xl text-[#1B3022]">
                    {invitation.groomNickname} &amp; {invitation.brideNickname}
                  </p>
                </div>
              )}

              {/* Bottom Scrim with Caption & Slideshow Controls */}
              {slides.length > 0 && (
                <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 sm:p-6 pt-16 flex flex-col gap-3">
                  <div className="flex items-end justify-between gap-4">
                    <p className="text-sm text-[#FAF9F6]/95 font-normal line-clamp-2">
                      {currentSlide?.caption ||
                        `${invitation.groomNickname} & ${invitation.brideNickname}`}
                    </p>

                    {slides.length > 1 && (
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono-tabular text-xs text-[#FAF9F6]/80 mr-1">
                          {safeIndex + 1}/{slides.length}
                        </span>
                        <button
                          type="button"
                          onClick={handlePrevSlide}
                          aria-label="Foto sebelumnya"
                          className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNextSlide}
                          aria-label="Foto berikutnya"
                          className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Slim slide selector bars */}
                  {slides.length > 1 && (
                    <div
                      className="flex items-center gap-1.5"
                      role="tablist"
                      aria-label="Pilih slide foto"
                    >
                      {slides.map((slide, idx) => (
                        <button
                          key={slide.slot}
                          type="button"
                          role="tab"
                          aria-selected={idx === safeIndex}
                          aria-label={`Tampilkan foto ${idx + 1}`}
                          onClick={() => setActiveSlide(idx)}
                          className={`h-1 rounded-full transition-all duration-300 ${
                            idx === safeIndex
                              ? 'flex-[2] bg-[#FAF9F6]'
                              : 'flex-1 bg-white/35 hover:bg-white/55'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Countdown Strip */}
        <div className="mt-12 pt-10 border-t border-[#E5E2DC] grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div className="bg-white border border-[#E5E2DC] rounded-xl px-5 py-4">
            <div className="font-mono-tabular text-3xl sm:text-4xl font-medium text-[#1B3022]">
              {String(countdown.days).padStart(2, '0')}
            </div>
            <div className="text-xs text-[#56615A] mt-1">Hari Menuju Acara</div>
          </div>
          <div className="bg-white border border-[#E5E2DC] rounded-xl px-5 py-4">
            <div className="font-mono-tabular text-3xl sm:text-4xl font-medium text-[#1B3022]">
              {String(countdown.hours).padStart(2, '0')}
            </div>
            <div className="text-xs text-[#56615A] mt-1">Jam</div>
          </div>
          <div className="bg-white border border-[#E5E2DC] rounded-xl px-5 py-4">
            <div className="font-mono-tabular text-3xl sm:text-4xl font-medium text-[#1B3022]">
              {String(countdown.minutes).padStart(2, '0')}
            </div>
            <div className="text-xs text-[#56615A] mt-1">Menit</div>
          </div>
          <div className="bg-white border border-[#E5E2DC] rounded-xl px-5 py-4">
            <div className="font-mono-tabular text-3xl sm:text-4xl font-medium text-[#1B3022]">
              {String(countdown.seconds).padStart(2, '0')}
            </div>
            <div className="text-xs text-[#56615A] mt-1">
              {countdown.isPast ? 'Hari Bahagia Telah Tiba' : 'Detik'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

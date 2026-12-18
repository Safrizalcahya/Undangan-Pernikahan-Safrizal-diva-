import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { CoupleSection } from './components/CoupleSection';
import { EventScheduleSection } from './components/EventScheduleSection';
import { GallerySection } from './components/GallerySection';
import { RsvpWishesSection } from './components/RsvpWishesSection';
import { CustomizerDrawer } from './components/CustomizerDrawer';
import { WeddingMusicPlayer } from './components/WeddingMusicPlayer';
import { auth, googleProvider } from './lib/firebase';
import { romanticAudio } from './lib/romanticAudio';
import {
  deletePhotoFromCloud,
  deleteWishFromCloud,
  getDefaultPhotosMap,
  loadLocalDraft,
  loadWeddingFromCloud,
  saveInvitationToCloud,
  saveLocalDraft,
  savePhotoToCloud,
  submitWishToCloud,
} from './lib/weddingService';
import {
  AttendanceStatus,
  DEFAULT_IMAGES,
  DEFAULT_INVITATION,
  GuestWish,
  PhotoSlot,
  RomanticSongId,
  WeddingInvitation,
} from './types/wedding';

function WeddingAppContent() {
  const [invitation, setInvitation] = useState<WeddingInvitation>(DEFAULT_INVITATION);
  const [photos, setPhotos] = useState<
    Record<PhotoSlot, { url: string; caption: string; isCustom: boolean }>
  >(getDefaultPhotosMap);
  const [wishes, setWishes] = useState<GuestWish[]>([]);
  const [existsInCloud, setExistsInCloud] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [savingCloud, setSavingCloud] = useState(false);
  const [saveStatusMessage, setSaveStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [removedDefaultSlots, setRemovedDefaultSlots] = useState<PhotoSlot[]>([]);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [lyricIndex, setLyricIndex] = useState(0);
  const youtubeIframeRef = useRef<HTMLIFrameElement | null>(null);

  const guestTargetName = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    return to ? to.trim().slice(0, 80) : null;
  }, []);

  useEffect(() => {
    document.title = `${invitation.groomNickname} & ${invitation.brideNickname} — Undangan Pernikahan`;
  }, [invitation.groomNickname, invitation.brideNickname]);

  useEffect(() => {
    const unsubscribe = romanticAudio.subscribe((playing, nextLyricIndex) => {
      if (invitation.songId !== 'youtube') {
        setIsPlayingMusic(playing);
        setLyricIndex(nextLyricIndex);
      }
    });
    return () => {
      unsubscribe();
      romanticAudio.pause();
    };
  }, [invitation.songId]);

  useEffect(() => {
    const handleYouTubeMessage = (event: MessageEvent) => {
      if (
        !event.origin.includes('youtube.com') &&
        !event.origin.includes('youtube-nocookie.com')
      ) {
        return;
      }
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data?.event === 'infoDelivery' && typeof data?.info?.playerState === 'number') {
          // 1 = playing, 2 = paused, 0 = ended
          if (data.info.playerState === 1) setIsPlayingMusic(true);
          if (data.info.playerState === 2 || data.info.playerState === 0) {
            setIsPlayingMusic(false);
          }
        }
      } catch {
        // Ignore non-JSON postMessages
      }
    };
    window.addEventListener('message', handleYouTubeMessage);
    return () => window.removeEventListener('message', handleYouTubeMessage);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const cloud = await loadWeddingFromCloud();
        if (!mounted) return;

        if (cloud.existsInCloud) {
          setInvitation(cloud.invitation);
          setPhotos(cloud.photos);
          setWishes(cloud.wishes);
          setExistsInCloud(true);
        } else {
          const draft = loadLocalDraft();
          if (draft?.invitation) {
            setInvitation({ ...DEFAULT_INVITATION, ...draft.invitation });
          }
          if (draft?.photos) {
            setPhotos({ ...getDefaultPhotosMap(), ...draft.photos });
          }
          setWishes(cloud.wishes);
          setExistsInCloud(false);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    void init();
    return () => {
      mounted = false;
    };
  }, []);

  const sendYouTubeCommand = (func: 'playVideo' | 'pauseVideo') => {
    const win = youtubeIframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');
  };

  const handleYouTubeIframeLoad = () => {
    const win = youtubeIframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(JSON.stringify({ event: 'listening' }), '*');
  };

  const handleToggleMusic = () => {
    if (invitation.songId === 'youtube') {
      romanticAudio.pause();
      if (isPlayingMusic) {
        sendYouTubeCommand('pauseVideo');
        setIsPlayingMusic(false);
      } else {
        sendYouTubeCommand('playVideo');
        setIsPlayingMusic(true);
      }
      return;
    }

    if (isPlayingMusic) {
      romanticAudio.pause();
    } else {
      void romanticAudio.play(invitation.songId);
    }
  };

  const handleSelectSong = (songId: RomanticSongId) => {
    handleUpdateInvitation({ songId });
    if (songId === 'youtube') {
      romanticAudio.pause();
      setIsPlayingMusic(false);
    } else {
      sendYouTubeCommand('pauseVideo');
      romanticAudio.setSong(songId);
    }
  };

  const handleUpdateInvitation = (patch: Partial<WeddingInvitation>) => {
    setInvitation((prev) => {
      const next = { ...prev, ...patch };
      saveLocalDraft(next, photos);
      return next;
    });
  };

  const handleUpdatePhoto = (
    slot: PhotoSlot,
    url: string,
    caption: string,
    isCustom: boolean
  ) => {
    setRemovedDefaultSlots((prev) => prev.filter((s) => s !== slot));
    setPhotos((prev) => {
      const next = { ...prev, [slot]: { url, caption, isCustom } };
      saveLocalDraft(invitation, next);
      return next;
    });
  };

  const handleResetPhoto = (slot: PhotoSlot) => {
    const def = DEFAULT_IMAGES[slot];
    setRemovedDefaultSlots((prev) => (prev.includes(slot) ? prev : [...prev, slot]));
    setPhotos((prev) => {
      const next = {
        ...prev,
        [slot]: { url: def.url, caption: def.caption, isCustom: false },
      };
      saveLocalDraft(invitation, next);
      return next;
    });
  };

  const handleSignIn = async () => {
    setSaveStatusMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setSaveStatusMessage({
        type: 'error',
        text: 'Gagal masuk dengan Google. Pastikan popup tidak diblokir browser.',
      });
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSaveToCloud = async () => {
    if (!user) return;
    setSavingCloud(true);
    setSaveStatusMessage(null);
    try {
      const ownerId = await saveInvitationToCloud(invitation, user.uid, existsInCloud);

      const slots = Object.keys(photos) as PhotoSlot[];
      for (const slot of slots) {
        const p = photos[slot];
        if (p.isCustom && p.url) {
          await savePhotoToCloud(slot, p.url, p.caption, ownerId);
        } else if (removedDefaultSlots.includes(slot)) {
          await deletePhotoFromCloud(slot);
        }
      }

      setInvitation((prev) => ({ ...prev, ownerId }));
      setExistsInCloud(true);
      setRemovedDefaultSlots([]);
      setSaveStatusMessage({
        type: 'success',
        text: 'Undangan dan foto berhasil disimpan secara online!',
      });
    } catch (err) {
      setSaveStatusMessage({
        type: 'error',
        text:
          err instanceof Error && err.message.includes('permission')
            ? 'Anda tidak memiliki izin mengubah undangan milik akun lain.'
            : 'Terjadi kendala saat menyimpan ke cloud. Silakan coba lagi.',
      });
    } finally {
      setSavingCloud(false);
    }
  };

  const handleSubmitWish = async (input: {
    guestName: string;
    attendance: AttendanceStatus;
    guestCount: number;
    message: string;
  }) => {
    if (existsInCloud) {
      const created = await submitWishToCloud(input);
      setWishes((prev) => [created, ...prev]);
    } else {
      const localWish: GuestWish = {
        id: `local_${Date.now()}`,
        invitationId: 'main',
        guestName: input.guestName,
        attendance: input.attendance,
        guestCount: input.guestCount,
        message: input.message,
        isPublic: true,
        createdAtMs: Date.now(),
      };
      setWishes((prev) => [localWish, ...prev]);
    }
  };

  const handleDeleteWish = async (wishId: string) => {
    if (wishId.startsWith('local_')) {
      setWishes((prev) => prev.filter((w) => w.id !== wishId));
      return;
    }
    await deleteWishFromCloud(wishId);
    setWishes((prev) => prev.filter((w) => w.id !== wishId));
  };

  const canModerate = Boolean(
    user &&
      (user.uid === invitation.ownerId ||
        user.email === 'safrizal.cahya@adm.dinus.ac.id')
  );

  const coupleTitle = `${invitation.groomNickname} & ${invitation.brideNickname}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1A241E]">
      <TopBar
        coupleTitle={coupleTitle}
        isEditorOpen={isEditorOpen}
        onToggleEditor={() => setIsEditorOpen((prev) => !prev)}
      />

      {loading ? (
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-20 space-y-6">
          <div className="h-8 w-48 bg-[#ECE9E1] rounded animate-pulse" />
          <div className="h-16 w-96 max-w-full bg-[#ECE9E1] rounded animate-pulse" />
          <div className="h-[400px] w-full bg-[#ECE9E1] rounded-2xl animate-pulse" />
        </main>
      ) : (
        <main className="flex-1">
          <HeroSection
            invitation={invitation}
            photos={photos}
            guestTargetName={guestTargetName}
            isPlayingMusic={isPlayingMusic}
            lyricIndex={lyricIndex}
            youtubeIframeRef={youtubeIframeRef}
            onToggleMusic={handleToggleMusic}
            onYouTubeIframeLoad={handleYouTubeIframeLoad}
          />

          <CoupleSection
            invitation={invitation}
            brideImageUrl={photos.bride.url}
            groomImageUrl={photos.groom.url}
          />

          <EventScheduleSection invitation={invitation} />

          <GallerySection photos={photos} coupleNames={coupleTitle} />

          <RsvpWishesSection
            wishes={wishes}
            existsInCloud={existsInCloud}
            canModerate={canModerate}
            onSubmitWish={handleSubmitWish}
            onDeleteWish={handleDeleteWish}
          />
        </main>
      )}

      <footer className="border-t border-[#E5E2DC] bg-[#F5F3EE]">
        <div className="max-w-[1200px] mx-auto px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#56615A]">
          <div className="font-editorial text-xl text-[#1B3022]">{coupleTitle}</div>
          <div>
            <span>{invitation.akadDateLabel}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{invitation.akadVenueName}</span>
          </div>
          <button
            type="button"
            onClick={() => setIsEditorOpen(true)}
            className="text-[#1B3022] hover:underline underline-offset-4"
          >
            Sesuaikan Undangan
          </button>
        </div>
      </footer>

      <WeddingMusicPlayer
        songId={invitation.songId}
        youtubeUrl={invitation.youtubeUrl}
        isPlaying={isPlayingMusic}
        lyricIndex={lyricIndex}
        onTogglePlay={handleToggleMusic}
      />

      <CustomizerDrawer
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        invitation={invitation}
        photos={photos}
        user={user}
        existsInCloud={existsInCloud}
        savingCloud={savingCloud}
        saveStatusMessage={saveStatusMessage}
        onUpdateInvitation={handleUpdateInvitation}
        onUpdatePhoto={handleUpdatePhoto}
        onResetPhoto={handleResetPhoto}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onSaveToCloud={handleSaveToCloud}
        isPlayingMusic={isPlayingMusic}
        onSelectSong={handleSelectSong}
        onToggleMusic={handleToggleMusic}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WeddingAppContent />
    </ErrorBoundary>
  );
}

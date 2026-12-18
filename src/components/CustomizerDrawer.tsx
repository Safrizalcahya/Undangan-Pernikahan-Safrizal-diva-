import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  CloudUpload,
  Copy,
  ImagePlus,
  LogIn,
  LogOut,
  Music,
  Pause,
  Play,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react';
import {
  DEFAULT_IMAGES,
  PhotoSlot,
  RomanticSongId,
  WeddingInvitation,
} from '../types/wedding';
import { compressImageFile } from '../lib/imageCompression';
import {
  BuiltInSongId,
  extractYouTubeVideoId,
  getYouTubeSongLabel,
  ROMANTIC_SONGS,
} from '../lib/romanticAudio';

type EditorTab = 'mempelai' | 'acara' | 'foto' | 'publikasi';

interface CustomizerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  invitation: WeddingInvitation;
  photos: Record<PhotoSlot, { url: string; caption: string; isCustom: boolean }>;
  user: User | null;
  existsInCloud: boolean;
  savingCloud: boolean;
  saveStatusMessage: { type: 'success' | 'error'; text: string } | null;
  onUpdateInvitation: (patch: Partial<WeddingInvitation>) => void;
  onUpdatePhoto: (slot: PhotoSlot, url: string, caption: string, isCustom: boolean) => void;
  onResetPhoto: (slot: PhotoSlot) => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveToCloud: () => Promise<void>;
  isPlayingMusic: boolean;
  onSelectSong: (songId: RomanticSongId) => void;
  onToggleMusic: () => void;
}

const PHOTO_SLOTS: PhotoSlot[] = [
  'hero',
  'bride',
  'groom',
  'gallery_1',
  'gallery_2',
  'gallery_3',
  'gallery_4',
];

function toDatetimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '2026-12-18T08:00';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function formatIndonesianDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export const CustomizerDrawer: React.FC<CustomizerDrawerProps> = ({
  isOpen,
  onClose,
  invitation,
  photos,
  user,
  existsInCloud,
  savingCloud,
  saveStatusMessage,
  onUpdateInvitation,
  onUpdatePhoto,
  onResetPhoto,
  onSignIn,
  onSignOut,
  onSaveToCloud,
  isPlayingMusic,
  onSelectSong,
  onToggleMusic,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('acara');
  const [uploadingSlot, setUploadingSlot] = useState<PhotoSlot | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [guestLinkName, setGuestLinkName] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = async (slot: PhotoSlot, file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setUploadingSlot(slot);
    try {
      const compressedDataUrl = await compressImageFile(file);
      onUpdatePhoto(slot, compressedDataUrl, photos[slot]?.caption || '', true);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Gagal memproses gambar yang dipilih.'
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleCopyShareUrl = async () => {
    const baseUrl = window.location.origin + window.location.pathname;
    const shareUrl = guestLinkName.trim()
      ? `${baseUrl}?to=${encodeURIComponent(guestLinkName.trim())}`
      : baseUrl;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDatetimeChange = (value: string) => {
    if (!value) return;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return;
    const iso = date.toISOString();
    const formattedDay = formatIndonesianDate(iso);
    onUpdateInvitation({
      weddingDateISO: iso,
      akadDateLabel: formattedDay || invitation.akadDateLabel,
      resepsiDateLabel: formattedDay || invitation.resepsiDateLabel,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Editor Kustomisasi Undangan"
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-2xl bg-[#FAF9F6] h-full flex flex-col border-l border-[#E5E2DC] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E5E2DC] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-[#1B3022]">
              Kustomisasi Undangan
            </h2>
            <p className="text-xs text-[#56615A]">
              Ubah tanggal, lokasi, nama mempelai, dan foto Anda secara langsung.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor"
            className="w-10 h-10 rounded-lg border border-[#E5E2DC] flex items-center justify-center text-[#1B3022] hover:bg-[#F3F1EC] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-3 bg-white border-b border-[#E5E2DC] shrink-0">
          <div className="grid grid-cols-4 gap-1 p-1 bg-[#F3F1EC] rounded-lg">
            {(
              [
                { id: 'acara', label: 'Tanggal & Tempat' },
                { id: 'foto', label: 'Foto Anda' },
                { id: 'mempelai', label: 'Mempelai' },
                { id: 'publikasi', label: 'Simpan & Bagikan' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-2 text-xs font-medium rounded-md transition-colors truncate ${
                  activeTab === tab.id
                    ? 'bg-white text-[#1B3022] shadow-sm'
                    : 'text-[#56615A] hover:text-[#1B3022]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'acara' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#1B3022]">
                  Tanggal Hitung Mundur (Countdown)
                </h3>
                <div className="space-y-1.5">
                  <label className="block text-xs text-[#56615A]">
                    Pilih Tanggal &amp; Jam Utama Acara
                  </label>
                  <input
                    type="datetime-local"
                    value={toDatetimeLocalValue(invitation.weddingDateISO)}
                    onChange={(e) => handleDatetimeChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg focus:outline-none focus:border-[#1B3022]"
                  />
                  <p className="text-xs text-[#5B6D5B]">
                    Mengubah tanggal di atas otomatis memperbarui teks hari &amp; tanggal Akad dan
                    Resepsi (tetap bisa diubah manual di bawah).
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#1B3022]">01. Detail Akad Nikah</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#56615A] mb-1">Tanggal Akad</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={invitation.akadDateLabel}
                      onChange={(e) => onUpdateInvitation({ akadDateLabel: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#56615A] mb-1">Jam Akad</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={invitation.akadTimeLabel}
                      onChange={(e) => onUpdateInvitation({ akadTimeLabel: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Nama Tempat / Gedung</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={invitation.akadVenueName}
                    onChange={(e) => onUpdateInvitation({ akadVenueName: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Alamat Lengkap</label>
                  <textarea
                    rows={2}
                    maxLength={260}
                    value={invitation.akadAddress}
                    onChange={(e) => onUpdateInvitation({ akadAddress: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Link Google Maps</label>
                  <input
                    type="url"
                    maxLength={400}
                    value={invitation.akadMapUrl}
                    onChange={(e) => onUpdateInvitation({ akadMapUrl: e.target.value })}
                    placeholder="https://maps.google.com/?q=..."
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
              </div>

              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#1B3022]">02. Detail Resepsi</h3>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateInvitation({
                        resepsiDateLabel: invitation.akadDateLabel,
                        resepsiVenueName: invitation.akadVenueName,
                        resepsiAddress: invitation.akadAddress,
                        resepsiMapUrl: invitation.akadMapUrl,
                      })
                    }
                    className="text-xs font-medium text-[#5B6D5B] hover:text-[#1B3022] underline underline-offset-4"
                  >
                    Samakan lokasi dengan Akad
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#56615A] mb-1">Tanggal Resepsi</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={invitation.resepsiDateLabel}
                      onChange={(e) => onUpdateInvitation({ resepsiDateLabel: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#56615A] mb-1">Jam Resepsi</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={invitation.resepsiTimeLabel}
                      onChange={(e) => onUpdateInvitation({ resepsiTimeLabel: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Nama Tempat / Gedung</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={invitation.resepsiVenueName}
                    onChange={(e) => onUpdateInvitation({ resepsiVenueName: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Alamat Lengkap</label>
                  <textarea
                    rows={2}
                    maxLength={260}
                    value={invitation.resepsiAddress}
                    onChange={(e) => onUpdateInvitation({ resepsiAddress: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Link Google Maps</label>
                  <input
                    type="url"
                    maxLength={400}
                    value={invitation.resepsiMapUrl}
                    onChange={(e) => onUpdateInvitation({ resepsiMapUrl: e.target.value })}
                    placeholder="https://maps.google.com/?q=..."
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'foto' && (
            <div className="space-y-4">
              <div className="bg-[#EEF3EE] border border-[#C5D5C5] rounded-xl p-4 text-xs text-[#1B3022] leading-relaxed">
                Pilih foto langsung dari galeri HP atau komputer Anda. Foto otomatis dikompresi
                secara aman di perangkat Anda agar cepat dimuat oleh para tamu.
              </div>

              {uploadError && (
                <div className="bg-[#FDF2F2] border border-[#F2C6C6] text-[#8B2626] rounded-xl p-3.5 text-xs">
                  {uploadError}
                </div>
              )}

              {PHOTO_SLOTS.map((slot) => {
                const slotMeta = DEFAULT_IMAGES[slot];
                const current = photos[slot];
                const isUploading = uploadingSlot === slot;
                return (
                  <div
                    key={slot}
                    className="bg-white border border-[#E5E2DC] rounded-xl p-4 flex flex-col sm:flex-row gap-4"
                  >
                    <div className="w-full sm:w-28 h-28 rounded-lg overflow-hidden bg-[#ECE9E1] border border-[#E5E2DC] shrink-0 flex items-center justify-center">
                      {current?.url ? (
                        <img
                          src={current.url}
                          alt={slotMeta.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[11px] text-[#56615A] px-2 text-center">
                          Belum diisi
                        </span>
                      )}
                    </div>

                    <div className="flex-1 space-y-2.5 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#1B3022]">
                          {slotMeta.label}
                        </span>
                        {current?.isCustom && (
                          <button
                            type="button"
                            onClick={() => onResetPhoto(slot)}
                            className="inline-flex items-center gap-1 text-[11px] text-[#56615A] hover:text-[#1B3022]"
                          >
                            <RotateCcw className="w-3 h-3" aria-hidden="true" />
                            <span>Reset Tema</span>
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1B3022] text-[#FAF9F6] text-xs font-medium rounded-lg cursor-pointer hover:bg-[#274230] transition-colors">
                          <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isUploading ? 'Memproses...' : 'Pilih Foto'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={isUploading}
                            onChange={(e) => void handleFileUpload(slot, e.target.files?.[0])}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      <input
                        type="text"
                        maxLength={140}
                        value={current?.caption || ''}
                        onChange={(e) =>
                          onUpdatePhoto(
                            slot,
                            current?.url || '',
                            e.target.value,
                            Boolean(current?.isCustom)
                          )
                        }
                        placeholder="Keterangan singkat foto (opsional)"
                        className="w-full px-3 py-1.5 text-xs bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'mempelai' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#1B3022]">Mempelai Wanita</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#56615A] mb-1">Nama Panggilan</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={invitation.brideNickname}
                      onChange={(e) => onUpdateInvitation({ brideNickname: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#56615A] mb-1">Nama Lengkap &amp; Gelar</label>
                    <input
                      type="text"
                      maxLength={100}
                      value={invitation.brideFullName}
                      onChange={(e) => onUpdateInvitation({ brideFullName: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Keterangan Orang Tua</label>
                  <input
                    type="text"
                    maxLength={160}
                    value={invitation.brideParents}
                    onChange={(e) => onUpdateInvitation({ brideParents: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Deskripsi Singkat</label>
                  <textarea
                    rows={2}
                    maxLength={240}
                    value={invitation.brideBio}
                    onChange={(e) => onUpdateInvitation({ brideBio: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
              </div>

              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#1B3022]">Mempelai Pria</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#56615A] mb-1">Nama Panggilan</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={invitation.groomNickname}
                      onChange={(e) => onUpdateInvitation({ groomNickname: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#56615A] mb-1">Nama Lengkap &amp; Gelar</label>
                    <input
                      type="text"
                      maxLength={100}
                      value={invitation.groomFullName}
                      onChange={(e) => onUpdateInvitation({ groomFullName: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Keterangan Orang Tua</label>
                  <input
                    type="text"
                    maxLength={160}
                    value={invitation.groomParents}
                    onChange={(e) => onUpdateInvitation({ groomParents: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Deskripsi Singkat</label>
                  <textarea
                    rows={2}
                    maxLength={240}
                    value={invitation.groomBio}
                    onChange={(e) => onUpdateInvitation({ groomBio: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'publikasi' && (
            <div className="space-y-6">
              {/* Romantic English Song Selection */}
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Music className="w-4 h-4 text-[#9A7B4F]" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-[#1B3022]">
                      Lagu Romantis (Bahasa Inggris)
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleMusic}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D4CFC5] rounded-lg text-xs font-medium text-[#1B3022] hover:bg-[#F3F1EC] transition-colors"
                  >
                    {isPlayingMusic ? (
                      <>
                        <Pause className="w-3 h-3" aria-hidden="true" />
                        <span>Jeda</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3" aria-hidden="true" />
                        <span>Pratinjau</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-2">
                  {/* YouTube Song Option */}
                  <div
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                      invitation.songId === 'youtube'
                        ? 'border-[#1B3022] bg-[#F5F3EE]'
                        : 'border-[#E5E2DC] bg-[#FAF9F6] hover:bg-[#F3F1EC]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSong('youtube')}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[#1B3022]">
                          {getYouTubeSongLabel(invitation.youtubeUrl).title}
                        </span>
                        {invitation.songId === 'youtube' && (
                          <span className="text-xs font-medium text-[#5B6D5B]">Dipilih</span>
                        )}
                      </div>
                      <p className="text-xs text-[#56615A] mt-0.5">
                        {getYouTubeSongLabel(invitation.youtubeUrl).subtitle}
                      </p>
                    </button>

                    <div className="mt-3 space-y-1">
                      <label className="block text-[11px] text-[#56615A]">
                        Link Lagu YouTube
                      </label>
                      <input
                        type="url"
                        maxLength={400}
                        value={invitation.youtubeUrl}
                        onChange={(e) => {
                          onUpdateInvitation({
                            songId: 'youtube',
                            youtubeUrl: e.target.value,
                          });
                        }}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#D4CFC5] rounded-lg"
                      />
                      {invitation.youtubeUrl && !extractYouTubeVideoId(invitation.youtubeUrl) && (
                        <p className="text-[11px] text-[#8B2626]">
                          Format link YouTube tidak dikenali. Gunakan link youtube.com atau
                          youtu.be.
                        </p>
                      )}
                    </div>
                  </div>

                  {(Object.keys(ROMANTIC_SONGS) as BuiltInSongId[]).map((id) => {
                    const track = ROMANTIC_SONGS[id];
                    const selected = invitation.songId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectSong(id)}
                        className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                          selected
                            ? 'border-[#1B3022] bg-[#F5F3EE]'
                            : 'border-[#E5E2DC] bg-[#FAF9F6] hover:bg-[#F3F1EC]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-[#1B3022]">
                            {track.title}
                          </span>
                          {selected && (
                            <span className="text-xs font-medium text-[#5B6D5B]">Dipilih</span>
                          )}
                        </div>
                        <p className="text-xs text-[#56615A] mt-0.5">{track.subtitle}</p>
                        <p className="text-xs italic text-[#4B564F] mt-1.5">
                          &ldquo;{track.lyrics[0]}&rdquo;
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quote & Story */}
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#1B3022]">Kutipan &amp; Kisah Cinta</h3>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Kutipan Pembuka</label>
                  <textarea
                    rows={3}
                    maxLength={450}
                    value={invitation.openingQuote}
                    onChange={(e) => onUpdateInvitation({ openingQuote: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Sumber Kutipan</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={invitation.openingQuoteSource}
                    onChange={(e) => onUpdateInvitation({ openingQuoteSource: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Kisah Singkat Kami</label>
                  <textarea
                    rows={4}
                    maxLength={1200}
                    value={invitation.loveStory}
                    onChange={(e) => onUpdateInvitation({ loveStory: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
              </div>

              {/* Optional Gift Info */}
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#1B3022]">
                  Tanda Kasih / Rekening (Kosongkan jika tidak ingin ditampilkan)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#56615A] mb-1">Nama Bank / E-Wallet</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={invitation.giftBankName}
                      onChange={(e) => onUpdateInvitation({ giftBankName: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#56615A] mb-1">Nomor Rekening</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={invitation.giftAccountNumber}
                      onChange={(e) => onUpdateInvitation({ giftAccountNumber: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#56615A] mb-1">Atas Nama</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={invitation.giftAccountHolder}
                    onChange={(e) => onUpdateInvitation({ giftAccountHolder: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                </div>
              </div>

              {/* Cloud Sync & Share Link */}
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1B3022]">
                      Simpan &amp; Publikasikan Online
                    </h3>
                    <p className="text-xs text-[#56615A] mt-0.5">
                      {existsInCloud
                        ? 'Undangan sudah aktif online dan siap dilihat oleh para tamu.'
                        : 'Masuk dengan Google lalu simpan agar tamu melihat foto, tanggal, dan tempat terbaru Anda.'}
                    </p>
                  </div>
                </div>

                {user ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F5F3EE] p-3.5 rounded-lg text-xs">
                    <div className="truncate">
                      <span className="text-[#56615A]">Masuk sebagai </span>
                      <span className="font-medium text-[#1B3022]">{user.email}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onSignOut()}
                      className="inline-flex items-center gap-1.5 text-[#56615A] hover:text-[#1B3022]"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Keluar</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => void onSignIn()}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-[#D4CFC5] bg-white hover:bg-[#F3F1EC] text-[#1B3022] text-xs font-medium rounded-lg transition-colors"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>Masuk dengan Google untuk Menyimpan ke Cloud</span>
                  </button>
                )}

                {saveStatusMessage && (
                  <div
                    className={`text-xs p-3 rounded-lg border ${
                      saveStatusMessage.type === 'success'
                        ? 'bg-[#EEF3EE] border-[#C5D5C5] text-[#1B3022]'
                        : 'bg-[#FDF2F2] border-[#F2C6C6] text-[#8B2626]'
                    }`}
                  >
                    {saveStatusMessage.text}
                  </div>
                )}

                <button
                  type="button"
                  disabled={!user || savingCloud}
                  onClick={() => void onSaveToCloud()}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#1B3022] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#274230] disabled:opacity-50 transition-colors"
                >
                  <CloudUpload className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {savingCloud
                      ? 'Menyimpan ke Cloud...'
                      : 'Simpan & Publikasikan Perubahan'}
                  </span>
                </button>
              </div>

              {/* Personalized Guest Link Generator */}
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#1B3022]">
                  <Share2 className="w-4 h-4 text-[#5B6D5B]" aria-hidden="true" />
                  <span>Bagikan Link Undangan ke Tamu</span>
                </div>
                <p className="text-xs text-[#56615A]">
                  Opsional: isi nama tamu untuk membuat sapaan khusus di halaman pembuka.
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={guestLinkName}
                    onChange={(e) => setGuestLinkName(e.target.value)}
                    placeholder="Contoh: Keluarga Bapak Andi"
                    className="flex-1 px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyShareUrl()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#F3F1EC] hover:bg-[#E7E3DA] text-[#1B3022] text-xs font-medium rounded-lg whitespace-nowrap transition-colors"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Link Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Salin Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-6 py-4 bg-white border-t border-[#E5E2DC] flex items-center justify-between gap-4 shrink-0">
          <span className="text-xs text-[#56615A]">
            Perubahan langsung tampil di halaman pratinjau.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#1B3022] text-[#FAF9F6] text-xs font-medium rounded-lg hover:bg-[#274230] transition-colors whitespace-nowrap"
          >
            Lihat Undangan
          </button>
        </div>
      </div>
    </div>
  );
};

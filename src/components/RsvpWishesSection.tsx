import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { AttendanceStatus, GuestWish } from '../types/wedding';

interface RsvpWishesSectionProps {
  wishes: GuestWish[];
  existsInCloud: boolean;
  canModerate: boolean;
  onSubmitWish: (input: {
    guestName: string;
    attendance: AttendanceStatus;
    guestCount: number;
    message: string;
  }) => Promise<void>;
  onDeleteWish: (wishId: string) => Promise<void>;
}

const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = {
  hadir: 'InsyaAllah Hadir',
  ragu: 'Masih Ragu',
  tidak_hadir: 'Berhalangan Hadir',
};

function formatWishDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

export const RsvpWishesSection: React.FC<RsvpWishesSectionProps> = ({
  wishes,
  existsInCloud,
  canModerate,
  onSubmitWish,
  onDeleteWish,
}) => {
  const [guestName, setGuestName] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus>('hadir');
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedName = guestName.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setFeedback({ type: 'error', text: 'Mohon isi nama lengkap minimal 2 karakter.' });
      return;
    }
    if (trimmedMessage.length < 2) {
      setFeedback({ type: 'error', text: 'Mohon tuliskan ucapan atau doa untuk mempelai.' });
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitWish({
        guestName: trimmedName,
        attendance,
        guestCount: attendance === 'tidak_hadir' ? 1 : guestCount,
        message: trimmedMessage,
      });
      setGuestName('');
      setMessage('');
      setGuestCount(1);
      setFeedback({
        type: 'success',
        text: existsInCloud
          ? 'Terima kasih, konfirmasi dan ucapan Anda telah tersimpan.'
          : 'Terima kasih! Ucapan tercatat dalam pratinjau (publikasikan undangan agar tersimpan online).',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Gagal mengirim ucapan. Silakan coba beberapa saat lagi.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const attendingGuestsTotal = wishes
    .filter((w) => w.attendance === 'hadir')
    .reduce((sum, w) => sum + w.guestCount, 0);

  return (
    <section id="ucapan" className="bg-[#FAF9F6]">
      <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-24 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#5B6D5B] mb-2">04. Konfirmasi &amp; Doa Restu</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1B3022]">
              Konfirmasi Kehadiran &amp; Ucapan
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#56615A] font-mono-tabular">
            <span>{wishes.length} Ucapan</span>
            <span aria-hidden="true">·</span>
            <span>{attendingGuestsTotal} Tamu Akan Hadir</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white border border-[#E5E2DC] rounded-2xl p-7 sm:p-8 space-y-5"
          >
            <div className="space-y-1.5">
              <label htmlFor="guest-name" className="block text-xs font-medium text-[#1B3022]">
                Nama Tamu
              </label>
              <input
                id="guest-name"
                type="text"
                maxLength={80}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Contoh: Budi Santoso & Keluarga"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg text-[#1A241E] placeholder:text-[#8E968F] focus:outline-none focus:border-[#1B3022]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#1B3022]">
                Status Kehadiran
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F3F1EC] rounded-lg">
                {(
                  [
                    { key: 'hadir', label: 'Hadir' },
                    { key: 'ragu', label: 'Masih Ragu' },
                    { key: 'tidak_hadir', label: 'Berhalangan' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setAttendance(opt.key)}
                    className={`py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      attendance === opt.key
                        ? 'bg-white text-[#1B3022] shadow-sm'
                        : 'text-[#56615A] hover:text-[#1B3022]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {attendance !== 'tidak_hadir' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="guest-count"
                  className="block text-xs font-medium text-[#1B3022]"
                >
                  Jumlah Tamu Hadir
                </label>
                <select
                  id="guest-count"
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg text-[#1A241E] focus:outline-none focus:border-[#1B3022]"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} Orang
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="guest-message"
                className="block text-xs font-medium text-[#1B3022]"
              >
                Ucapan &amp; Doa
              </label>
              <textarea
                id="guest-message"
                rows={4}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan doa restu untuk kedua mempelai..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D4CFC5] rounded-lg text-[#1A241E] placeholder:text-[#8E968F] focus:outline-none focus:border-[#1B3022]"
              />
            </div>

            {feedback && (
              <div
                role="status"
                className={`text-xs px-3.5 py-2.5 rounded-lg border ${
                  feedback.type === 'success'
                    ? 'bg-[#EEF3EE] border-[#C5D5C5] text-[#1B3022]'
                    : 'bg-[#FDF2F2] border-[#F2C6C6] text-[#8B2626]'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 bg-[#1B3022] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#274230] disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}
            </button>
          </form>

          {/* Wishes Feed */}
          <div className="lg:col-span-7 space-y-4">
            {wishes.length === 0 ? (
              <div className="bg-white border border-[#E5E2DC] rounded-2xl p-10 text-center space-y-2">
                <p className="font-editorial text-2xl text-[#1B3022]">
                  Belum Ada Ucapan Tamu
                </p>
                <p className="text-sm text-[#56615A]">
                  Jadilah yang pertama mengirimkan doa restu dan konfirmasi kehadiran.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E2DC] bg-white border border-[#E5E2DC] rounded-2xl overflow-hidden">
                {wishes.map((wish) => (
                  <article key={wish.id} className="p-6 space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-semibold text-[#1B3022]">
                          {wish.guestName}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#56615A] mt-0.5">
                          <span>{ATTENDANCE_LABELS[wish.attendance]}</span>
                          {wish.attendance !== 'tidak_hadir' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">{wish.guestCount} Tamu</span>
                            </>
                          )}
                          {wish.createdAtMs > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{formatWishDate(wish.createdAtMs)}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {canModerate && (
                        <button
                          type="button"
                          onClick={() => void onDeleteWish(wish.id)}
                          aria-label={`Hapus ucapan dari ${wish.guestName}`}
                          className="p-2 text-[#7A837C] hover:text-[#8B2626] transition-colors rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-[#3B463F] leading-relaxed">{wish.message}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

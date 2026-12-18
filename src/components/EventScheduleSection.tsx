import React, { useState } from 'react';
import { Check, Copy, Gift, MapPin } from 'lucide-react';
import { WeddingInvitation } from '../types/wedding';

interface EventScheduleSectionProps {
  invitation: WeddingInvitation;
}

export const EventScheduleSection: React.FC<EventScheduleSectionProps> = ({ invitation }) => {
  const [showGift, setShowGift] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  const hasGiftInfo = Boolean(
    invitation.giftBankName.trim() && invitation.giftAccountNumber.trim()
  );

  const handleCopyAccount = async () => {
    if (!invitation.giftAccountNumber) return;
    try {
      await navigator.clipboard.writeText(invitation.giftAccountNumber);
      setCopiedAccount(true);
      window.setTimeout(() => setCopiedAccount(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section id="acara" className="border-b border-[#E5E2DC] bg-[#FAF9F6]">
      <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-24 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#5B6D5B] mb-2">02. Rangkaian Acara</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1B3022]">
              Waktu &amp; Tempat Pelaksanaan
            </h2>
          </div>
          <p className="text-sm text-[#56615A] max-w-md">
            Kehadiran dan doa restu Anda merupakan kehormatan serta kebahagiaan bagi kami
            sekeluarga.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Akad Nikah */}
          <article className="bg-white border border-[#E5E2DC] rounded-2xl p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs text-[#9A7B4F] font-medium">01. Prosesi Sakral</div>
              <h3 className="font-editorial text-3xl font-medium text-[#1B3022]">Akad Nikah</h3>

              <div className="pt-4 border-t border-[#ECE9E1] space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#56615A]">Hari &amp; Tanggal</span>
                  <span className="font-medium text-[#1B3022] text-right">
                    {invitation.akadDateLabel || '-'}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#56615A]">Pukul</span>
                  <span className="font-mono-tabular font-medium text-[#1B3022] text-right">
                    {invitation.akadTimeLabel || '-'}
                  </span>
                </div>
                <div className="pt-2">
                  <div className="font-semibold text-[#1B3022]">
                    {invitation.akadVenueName || 'Lokasi Akad'}
                  </div>
                  <p className="text-[#56615A] mt-1 leading-relaxed">
                    {invitation.akadAddress || '-'}
                  </p>
                </div>
              </div>
            </div>

            {invitation.akadMapUrl && (
              <div className="pt-2">
                <a
                  href={invitation.akadMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D4CFC5] rounded-lg text-xs font-medium text-[#1B3022] hover:bg-[#F3F1EC] transition-colors whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#5B6D5B]" aria-hidden="true" />
                  <span>Buka Google Maps</span>
                </a>
              </div>
            )}
          </article>

          {/* Resepsi */}
          <article className="bg-white border border-[#E5E2DC] rounded-2xl p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs text-[#9A7B4F] font-medium">02. Ramah Tamah</div>
              <h3 className="font-editorial text-3xl font-medium text-[#1B3022]">
                Resepsi Pernikahan
              </h3>

              <div className="pt-4 border-t border-[#ECE9E1] space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#56615A]">Hari &amp; Tanggal</span>
                  <span className="font-medium text-[#1B3022] text-right">
                    {invitation.resepsiDateLabel || '-'}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#56615A]">Pukul</span>
                  <span className="font-mono-tabular font-medium text-[#1B3022] text-right">
                    {invitation.resepsiTimeLabel || '-'}
                  </span>
                </div>
                <div className="pt-2">
                  <div className="font-semibold text-[#1B3022]">
                    {invitation.resepsiVenueName || 'Lokasi Resepsi'}
                  </div>
                  <p className="text-[#56615A] mt-1 leading-relaxed">
                    {invitation.resepsiAddress || '-'}
                  </p>
                </div>
              </div>
            </div>

            {invitation.resepsiMapUrl && (
              <div className="pt-2">
                <a
                  href={invitation.resepsiMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D4CFC5] rounded-lg text-xs font-medium text-[#1B3022] hover:bg-[#F3F1EC] transition-colors whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#5B6D5B]" aria-hidden="true" />
                  <span>Buka Google Maps</span>
                </a>
              </div>
            )}
          </article>
        </div>

        {/* Optional Wedding Gift Panel */}
        {hasGiftInfo && (
          <div className="border-t border-[#E5E2DC] pt-10">
            <div className="bg-white border border-[#E5E2DC] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#5B6D5B] font-medium">
                  <Gift className="w-4 h-4 text-[#9A7B4F]" aria-hidden="true" />
                  <span>Tanda Kasih</span>
                </div>
                <p className="text-sm text-[#4B564F]">
                  Doa restu Anda adalah karunia terindah. Bagi yang ingin memberikan tanda kasih
                  secara digital, detail rekening tersedia di sini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGift((prev) => !prev)}
                className="px-4 py-2.5 border border-[#D4CFC5] rounded-lg text-xs font-medium text-[#1B3022] hover:bg-[#F3F1EC] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                {showGift ? 'Tutup Detail Rekening' : 'Lihat Detail Rekening'}
              </button>
            </div>

            {showGift && (
              <div className="mt-4 bg-[#F5F3EE] border border-[#E5E2DC] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-[#56615A]">{invitation.giftBankName}</div>
                  <div className="font-mono-tabular text-xl font-medium text-[#1B3022]">
                    {invitation.giftAccountNumber}
                  </div>
                  {invitation.giftAccountHolder && (
                    <div className="text-xs text-[#4B564F]">
                      a.n. {invitation.giftAccountHolder}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1B3022] text-[#FAF9F6] text-xs font-medium rounded-lg hover:bg-[#274230] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  {copiedAccount ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Nomor Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Salin Nomor Rekening</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

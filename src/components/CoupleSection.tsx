import React, { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { WeddingInvitation } from '../types/wedding';

interface CoupleSectionProps {
  invitation: WeddingInvitation;
  brideImageUrl: string;
  groomImageUrl: string;
}

const PortraitCard: React.FC<{
  imageUrl: string;
  roleLabel: string;
  fullName: string;
  parents: string;
  bio: string;
}> = ({ imageUrl, roleLabel, fullName, parents, bio }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  return (
    <article className="bg-white border border-[#E5E2DC] rounded-2xl overflow-hidden flex flex-col">
      <div className="aspect-[3/4] w-full bg-[#ECE9E1] overflow-hidden">
        {!failed && imageUrl ? (
          <img
            src={imageUrl}
            alt={`Potret ${fullName}`}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-[#56615A]">
            <User className="w-10 h-10 mb-3 text-[#9A7B4F]" aria-hidden="true" />
            <p className="font-editorial text-2xl text-[#1B3022]">{fullName}</p>
          </div>
        )}
      </div>

      <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="text-xs text-[#9A7B4F] font-medium">{roleLabel}</div>
          <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1B3022] [text-wrap:balance]">
            {fullName}
          </h3>
          {parents && <p className="text-sm text-[#4B564F] leading-relaxed">{parents}</p>}
        </div>
        {bio && (
          <p className="text-sm text-[#56615A] leading-relaxed pt-4 border-t border-[#ECE9E1]">
            {bio}
          </p>
        )}
      </div>
    </article>
  );
};

export const CoupleSection: React.FC<CoupleSectionProps> = ({
  invitation,
  brideImageUrl,
  groomImageUrl,
}) => {
  return (
    <section id="mempelai" className="border-b border-[#E5E2DC] bg-[#F5F3EE]">
      <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-24 space-y-16">
        {/* Opening Quote */}
        {invitation.openingQuote && (
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <p className="font-editorial italic text-2xl sm:text-3xl leading-relaxed text-[#1B3022] [text-wrap:balance]">
              &ldquo;{invitation.openingQuote}&rdquo;
            </p>
            {invitation.openingQuoteSource && (
              <p className="text-xs text-[#5B6D5B] font-medium">
                {invitation.openingQuoteSource}
              </p>
            )}
          </div>
        )}

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-t border-[#E5E2DC] pt-12">
          <div>
            <p className="text-xs text-[#5B6D5B] mb-2">01. Mempelai Berbahagia</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1B3022]">
              Dua Hati dalam Satu Langkah
            </h2>
          </div>
          <p className="text-sm text-[#56615A] max-w-md">
            Dengan penuh rasa syukur, keluarga besar kedua mempelai memohon doa restu untuk
            memulai perjalanan hidup baru bersama.
          </p>
        </div>

        {/* Bride & Groom Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          <PortraitCard
            imageUrl={brideImageUrl}
            roleLabel="Mempelai Wanita"
            fullName={invitation.brideFullName}
            parents={invitation.brideParents}
            bio={invitation.brideBio}
          />
          <PortraitCard
            imageUrl={groomImageUrl}
            roleLabel="Mempelai Pria"
            fullName={invitation.groomFullName}
            parents={invitation.groomParents}
            bio={invitation.groomBio}
          />
        </div>

        {/* Love Story */}
        {invitation.loveStory && (
          <div className="bg-white border border-[#E5E2DC] rounded-2xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs text-[#5B6D5B] mb-1">Perjalanan Cinta</p>
              <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1B3022]">
                Kisah Kami
              </h3>
            </div>
            <div className="lg:col-span-8">
              <p className="text-[15px] leading-relaxed text-[#4B564F] whitespace-pre-line">
                {invitation.loveStory}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

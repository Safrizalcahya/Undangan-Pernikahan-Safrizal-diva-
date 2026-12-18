import React from 'react';
import { Pencil, X } from 'lucide-react';

interface TopBarProps {
  coupleTitle: string;
  isEditorOpen: boolean;
  onToggleEditor: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  coupleTitle,
  isEditorOpen,
  onToggleEditor,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/92 backdrop-blur-md border-b border-[#E5E2DC]">
      <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#beranda"
          className="font-editorial text-2xl font-semibold tracking-tight text-[#1B3022] whitespace-nowrap shrink-0 truncate max-w-[200px] sm:max-w-none"
        >
          {coupleTitle}
        </a>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#56615A]">
          <a
            href="#mempelai"
            className="hover:text-[#1B3022] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Mempelai
          </a>
          <a
            href="#acara"
            className="hover:text-[#1B3022] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Acara
          </a>
          <a
            href="#galeri"
            className="hover:text-[#1B3022] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Galeri
          </a>
          <a
            href="#ucapan"
            className="hover:text-[#1B3022] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ucapan
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onToggleEditor}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 bg-[#1B3022] text-[#FAF9F6] hover:bg-[#274230] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3022]"
          >
            {isEditorOpen ? (
              <>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tutup Editor</span>
              </>
            ) : (
              <>
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Undangan</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export type PhotoSlot =
  | 'hero'
  | 'bride'
  | 'groom'
  | 'gallery_1'
  | 'gallery_2'
  | 'gallery_3'
  | 'gallery_4';

export type AttendanceStatus = 'hadir' | 'tidak_hadir' | 'ragu';

export type RomanticSongId =
  | 'youtube'
  | 'forever_begins'
  | 'always_only_you'
  | 'evening_sky';

export interface WeddingInvitation {
  ownerId: string;
  brideNickname: string;
  groomNickname: string;
  brideFullName: string;
  groomFullName: string;
  brideParents: string;
  groomParents: string;
  brideBio: string;
  groomBio: string;
  weddingDateISO: string;
  akadDateLabel: string;
  akadTimeLabel: string;
  akadVenueName: string;
  akadAddress: string;
  akadMapUrl: string;
  resepsiDateLabel: string;
  resepsiTimeLabel: string;
  resepsiVenueName: string;
  resepsiAddress: string;
  resepsiMapUrl: string;
  openingQuote: string;
  openingQuoteSource: string;
  loveStory: string;
  giftBankName: string;
  giftAccountNumber: string;
  giftAccountHolder: string;
  songId: RomanticSongId;
  youtubeUrl: string;
}

export interface InvitationPhoto {
  id: PhotoSlot;
  invitationId: string;
  ownerId: string;
  slot: PhotoSlot;
  imageUrl: string;
  caption: string;
  isPublic: boolean;
}

export interface GuestWish {
  id: string;
  invitationId: string;
  guestName: string;
  attendance: AttendanceStatus;
  guestCount: number;
  message: string;
  isPublic: boolean;
  createdAtMs: number;
}

export const DEFAULT_IMAGES: Record<PhotoSlot, { url: string; caption: string; label: string }> = {
  hero: {
    url: '/src/assets/images/wedding_hero_botanical_1797575679403.jpg',
    caption: 'Langkah pertama menuju lembaran baru bersama.',
    label: 'Foto Sampul Utama',
  },
  bride: {
    url: '/src/assets/images/wedding_bride_portrait_1797575681587.jpg',
    caption: 'Mauluddiva Maslikah',
    label: 'Foto Mempelai Wanita',
  },
  groom: {
    url: '/src/assets/images/wedding_groom_portrait_1797575682119.jpg',
    caption: 'Safrizal Cahya Nugraha',
    label: 'Foto Mempelai Pria',
  },
  gallery_1: {
    url: '/src/assets/images/wedding_gallery_ceremony_1797575682476.jpg',
    caption: 'Suasana taman tempat janji suci akan diucapkan.',
    label: 'Galeri Foto 1',
  },
  gallery_2: {
    url: '/src/assets/images/wedding_gallery_rings_1797575683806.jpg',
    caption: 'Simbol ikatan suci dan komitmen seumur hidup.',
    label: 'Galeri Foto 2',
  },
  gallery_3: {
    url: '',
    caption: 'Momen kebersamaan yang tak terlupakan.',
    label: 'Galeri Foto 3 (Opsional)',
  },
  gallery_4: {
    url: '',
    caption: 'Menanti hari bahagia bersama orang tercinta.',
    label: 'Galeri Foto 4 (Opsional)',
  },
};

export const DEFAULT_INVITATION: WeddingInvitation = {
  ownerId: '',
  brideNickname: 'Mauluddiva',
  groomNickname: 'Safrizal',
  brideFullName: 'Mauluddiva Maslikah',
  groomFullName: 'Safrizal Cahya Nugraha',
  brideParents: 'Putri tercinta dari keluarga Mauluddiva Maslikah',
  groomParents: 'Putra tercinta dari keluarga Safrizal Cahya Nugraha',
  brideBio:
    'Melangkah bersama dengan ketulusan hati, kehangatan, dan doa menuju kehidupan baru yang penuh berkah.',
  groomBio:
    'Berkomitmen menjaga janji suci dan membangun rumah tangga yang penuh kasih sayang dan ketenangan.',
  weddingDateISO: '2026-12-18T08:00:00+07:00',
  akadDateLabel: 'Jumat, 18 Desember 2026',
  akadTimeLabel: '08.00 – 10.00 WIB',
  akadVenueName: 'Pendopo Taman Sari',
  akadAddress: 'Jl. Taman Diponegoro No. 14, Semarang, Jawa Tengah',
  akadMapUrl: 'https://maps.google.com/?q=Semarang+Jawa+Tengah',
  resepsiDateLabel: 'Jumat, 18 Desember 2026',
  resepsiTimeLabel: '11.00 – 14.00 WIB',
  resepsiVenueName: 'Pendopo Taman Sari',
  resepsiAddress: 'Jl. Taman Diponegoro No. 14, Semarang, Jawa Tengah',
  resepsiMapUrl: 'https://maps.google.com/?q=Semarang+Jawa+Tengah',
  openingQuote:
    'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.',
  openingQuoteSource: 'QS. Ar-Rum : 21',
  loveStory:
    'Berawal dari pertemuan sederhana yang dipenuhi rasa saling percaya, kami melangkah bersama melewati berbagai cerita hingga akhirnya memantapkan hati untuk mengikat janji suci pernikahan. Semoga langkah kecil ini menjadi awal dari keluarga yang sakinah, mawaddah, dan warahmah.',
  giftBankName: 'Bank BCA',
  giftAccountNumber: '0098765432',
  giftAccountHolder: 'Mauluddiva Maslikah',
  songId: 'youtube',
  youtubeUrl: 'https://www.youtube.com/watch?v=_ZKliUdu4T0',
};

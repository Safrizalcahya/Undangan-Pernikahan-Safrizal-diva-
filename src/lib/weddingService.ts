import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AttendanceStatus,
  DEFAULT_IMAGES,
  DEFAULT_INVITATION,
  GuestWish,
  InvitationPhoto,
  PhotoSlot,
  WeddingInvitation,
} from '../types/wedding';
import { db, handleFirestoreError, OperationType } from './firebase';

const INVITATION_ID = 'main';
const LOCAL_DRAFT_KEY = 'temu_janji_draft_v3';

function clip(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function sanitizeInvitationPayload(inv: WeddingInvitation, ownerId: string) {
  return {
    ownerId: clip(ownerId, 128),
    brideNickname: clip(inv.brideNickname || 'Mempelai Wanita', 40),
    groomNickname: clip(inv.groomNickname || 'Mempelai Pria', 40),
    brideFullName: clip(inv.brideFullName || 'Nama Mempelai Wanita', 100),
    groomFullName: clip(inv.groomFullName || 'Nama Mempelai Pria', 100),
    brideParents: clip(inv.brideParents, 160),
    groomParents: clip(inv.groomParents, 160),
    brideBio: clip(inv.brideBio, 240),
    groomBio: clip(inv.groomBio, 240),
    weddingDateISO: clip(inv.weddingDateISO, 40),
    akadDateLabel: clip(inv.akadDateLabel, 80),
    akadTimeLabel: clip(inv.akadTimeLabel, 60),
    akadVenueName: clip(inv.akadVenueName, 120),
    akadAddress: clip(inv.akadAddress, 260),
    akadMapUrl: clip(inv.akadMapUrl, 400),
    resepsiDateLabel: clip(inv.resepsiDateLabel, 80),
    resepsiTimeLabel: clip(inv.resepsiTimeLabel, 60),
    resepsiVenueName: clip(inv.resepsiVenueName, 120),
    resepsiAddress: clip(inv.resepsiAddress, 260),
    resepsiMapUrl: clip(inv.resepsiMapUrl, 400),
    openingQuote: clip(inv.openingQuote, 450),
    openingQuoteSource: clip(inv.openingQuoteSource, 120),
    loveStory: clip(inv.loveStory, 1200),
    giftBankName: clip(inv.giftBankName, 60),
    giftAccountNumber: clip(inv.giftAccountNumber, 40),
    giftAccountHolder: clip(inv.giftAccountHolder, 100),
    songId: inv.songId || 'youtube',
    youtubeUrl: clip(inv.youtubeUrl || DEFAULT_INVITATION.youtubeUrl, 400),
    updatedAt: serverTimestamp(),
  };
}

export interface LoadedWeddingState {
  invitation: WeddingInvitation;
  photos: Record<PhotoSlot, { url: string; caption: string; isCustom: boolean }>;
  wishes: GuestWish[];
  existsInCloud: boolean;
}

export function getDefaultPhotosMap(): Record<
  PhotoSlot,
  { url: string; caption: string; isCustom: boolean }
> {
  return {
    hero: { url: DEFAULT_IMAGES.hero.url, caption: DEFAULT_IMAGES.hero.caption, isCustom: false },
    bride: { url: DEFAULT_IMAGES.bride.url, caption: DEFAULT_IMAGES.bride.caption, isCustom: false },
    groom: { url: DEFAULT_IMAGES.groom.url, caption: DEFAULT_IMAGES.groom.caption, isCustom: false },
    gallery_1: {
      url: DEFAULT_IMAGES.gallery_1.url,
      caption: DEFAULT_IMAGES.gallery_1.caption,
      isCustom: false,
    },
    gallery_2: {
      url: DEFAULT_IMAGES.gallery_2.url,
      caption: DEFAULT_IMAGES.gallery_2.caption,
      isCustom: false,
    },
    gallery_3: {
      url: DEFAULT_IMAGES.gallery_3.url,
      caption: DEFAULT_IMAGES.gallery_3.caption,
      isCustom: false,
    },
    gallery_4: {
      url: DEFAULT_IMAGES.gallery_4.url,
      caption: DEFAULT_IMAGES.gallery_4.caption,
      isCustom: false,
    },
  };
}

export function saveLocalDraft(
  invitation: WeddingInvitation,
  photos: Record<PhotoSlot, { url: string; caption: string; isCustom: boolean }>
): void {
  try {
    localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify({ invitation, photos }));
  } catch {
    // Ignore quota exceeded in localStorage
  }
}

export function loadLocalDraft(): {
  invitation?: WeddingInvitation;
  photos?: Record<PhotoSlot, { url: string; caption: string; isCustom: boolean }>;
} | null {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearLocalDraft(): void {
  try {
    localStorage.removeItem(LOCAL_DRAFT_KEY);
  } catch {
    // Ignore
  }
}

export async function loadWeddingFromCloud(): Promise<LoadedWeddingState> {
  const photosMap = getDefaultPhotosMap();
  let invitation: WeddingInvitation = { ...DEFAULT_INVITATION };
  let existsInCloud = false;

  const invPath = `invitations/${INVITATION_ID}`;
  try {
    const invSnap = await getDoc(doc(db, 'invitations', INVITATION_ID));
    if (invSnap.exists()) {
      existsInCloud = true;
      const data = invSnap.data();
      invitation = {
        ...DEFAULT_INVITATION,
        ownerId: String(data.ownerId || ''),
        brideNickname: String(data.brideNickname || DEFAULT_INVITATION.brideNickname),
        groomNickname: String(data.groomNickname || DEFAULT_INVITATION.groomNickname),
        brideFullName: String(data.brideFullName || DEFAULT_INVITATION.brideFullName),
        groomFullName: String(data.groomFullName || DEFAULT_INVITATION.groomFullName),
        brideParents: String(data.brideParents ?? ''),
        groomParents: String(data.groomParents ?? ''),
        brideBio: String(data.brideBio ?? ''),
        groomBio: String(data.groomBio ?? ''),
        weddingDateISO: String(data.weddingDateISO || DEFAULT_INVITATION.weddingDateISO),
        akadDateLabel: String(data.akadDateLabel ?? ''),
        akadTimeLabel: String(data.akadTimeLabel ?? ''),
        akadVenueName: String(data.akadVenueName ?? ''),
        akadAddress: String(data.akadAddress ?? ''),
        akadMapUrl: String(data.akadMapUrl ?? ''),
        resepsiDateLabel: String(data.resepsiDateLabel ?? ''),
        resepsiTimeLabel: String(data.resepsiTimeLabel ?? ''),
        resepsiVenueName: String(data.resepsiVenueName ?? ''),
        resepsiAddress: String(data.resepsiAddress ?? ''),
        resepsiMapUrl: String(data.resepsiMapUrl ?? ''),
        openingQuote: String(data.openingQuote ?? ''),
        openingQuoteSource: String(data.openingQuoteSource ?? ''),
        loveStory: String(data.loveStory ?? ''),
        giftBankName: String(data.giftBankName ?? ''),
        giftAccountNumber: String(data.giftAccountNumber ?? ''),
        giftAccountHolder: String(data.giftAccountHolder ?? ''),
        songId:
          data.songId === 'forever_begins' ||
          data.songId === 'always_only_you' ||
          data.songId === 'evening_sky' ||
          data.songId === 'youtube'
            ? data.songId
            : 'youtube',
        youtubeUrl: String(data.youtubeUrl || DEFAULT_INVITATION.youtubeUrl),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, invPath);
  }

  const photosPath = `invitations/${INVITATION_ID}/photos`;
  try {
    const photosQuery = query(
      collection(db, 'invitations', INVITATION_ID, 'photos'),
      where('isPublic', '==', true),
      limit(20)
    );
    const photosSnap = await getDocs(photosQuery);
    photosSnap.forEach((docSnap) => {
      const p = docSnap.data() as Partial<InvitationPhoto>;
      if (p.slot && p.slot in photosMap && p.imageUrl) {
        photosMap[p.slot] = {
          url: String(p.imageUrl),
          caption: String(p.caption || ''),
          isCustom: true,
        };
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, photosPath);
  }

  const wishesPath = `invitations/${INVITATION_ID}/wishes`;
  const wishes: GuestWish[] = [];
  try {
    const wishesQuery = query(
      collection(db, 'invitations', INVITATION_ID, 'wishes'),
      where('isPublic', '==', true),
      limit(100)
    );
    const wishesSnap = await getDocs(wishesQuery);
    wishesSnap.forEach((docSnap) => {
      const w = docSnap.data();
      const createdAtMs =
        w.createdAt && typeof w.createdAt.toMillis === 'function'
          ? w.createdAt.toMillis()
          : Date.now();
      wishes.push({
        id: docSnap.id,
        invitationId: String(w.invitationId || INVITATION_ID),
        guestName: String(w.guestName || 'Tamu Undangan'),
        attendance: (w.attendance as AttendanceStatus) || 'hadir',
        guestCount: Number(w.guestCount || 1),
        message: String(w.message || ''),
        isPublic: Boolean(w.isPublic),
        createdAtMs,
      });
    });
    wishes.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, wishesPath);
  }

  return { invitation, photos: photosMap, wishes, existsInCloud };
}

export async function saveInvitationToCloud(
  invitation: WeddingInvitation,
  currentUid: string,
  existsInCloud: boolean
): Promise<string> {
  const path = `invitations/${INVITATION_ID}`;
  const effectiveOwnerId = existsInCloud && invitation.ownerId ? invitation.ownerId : currentUid;
  const payload = sanitizeInvitationPayload(invitation, effectiveOwnerId);

  try {
    if (!existsInCloud) {
      await setDoc(doc(db, 'invitations', INVITATION_ID), payload);
    } else {
      const { ownerId: _ignoredOwner, ...updatableFields } = payload;
      await updateDoc(doc(db, 'invitations', INVITATION_ID), updatableFields);
    }
    return effectiveOwnerId;
  } catch (error) {
    handleFirestoreError(error, existsInCloud ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function savePhotoToCloud(
  slot: PhotoSlot,
  imageUrl: string,
  caption: string,
  ownerId: string
): Promise<void> {
  const path = `invitations/${INVITATION_ID}/photos/${slot}`;
  const photoRef = doc(db, 'invitations', INVITATION_ID, 'photos', slot);
  try {
    const existingSnap = await getDoc(photoRef);
    const payload = {
      invitationId: INVITATION_ID,
      ownerId: clip(ownerId, 128),
      slot,
      imageUrl: imageUrl.slice(0, 450000),
      caption: clip(caption, 140),
      isPublic: true,
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(photoRef, {
        slot: payload.slot,
        imageUrl: payload.imageUrl,
        caption: payload.caption,
        isPublic: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(photoRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePhotoFromCloud(slot: PhotoSlot): Promise<void> {
  const path = `invitations/${INVITATION_ID}/photos/${slot}`;
  try {
    await deleteDoc(doc(db, 'invitations', INVITATION_ID, 'photos', slot));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitWishToCloud(input: {
  guestName: string;
  attendance: AttendanceStatus;
  guestCount: number;
  message: string;
}): Promise<GuestWish> {
  const wishId = `wish_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `invitations/${INVITATION_ID}/wishes/${wishId}`;
  const safeCount = Math.min(10, Math.max(1, Math.floor(input.guestCount || 1)));
  const cleanName = clip(input.guestName, 80);
  const cleanMsg = clip(input.message, 500);

  try {
    await setDoc(doc(db, 'invitations', INVITATION_ID, 'wishes', wishId), {
      invitationId: INVITATION_ID,
      guestName: cleanName,
      attendance: input.attendance,
      guestCount: safeCount,
      message: cleanMsg,
      isPublic: true,
      createdAt: serverTimestamp(),
    });
    return {
      id: wishId,
      invitationId: INVITATION_ID,
      guestName: cleanName,
      attendance: input.attendance,
      guestCount: safeCount,
      message: cleanMsg,
      isPublic: true,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteWishFromCloud(wishId: string): Promise<void> {
  const path = `invitations/${INVITATION_ID}/wishes/${wishId}`;
  try {
    await deleteDoc(doc(db, 'invitations', INVITATION_ID, 'wishes', wishId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

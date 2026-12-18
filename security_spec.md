# Security Specification & Payload-First TDD

## 1. Data Invariants
1. A `WeddingInvitation` document at `/invitations/{invitationId}` may only be created by a verified signed-in user whose `ownerId` matches `request.auth.uid`, and updated only by that `ownerId` (immortal field) or a verified admin (`safrizal.cahya@adm.dinus.ac.id` with `email_verified == true` or `/admins/$(uid)`).
2. An `InvitationPhoto` document at `/invitations/{invitationId}/photos/{photoId}` cannot exist without a valid parent `invitations/{invitationId}` document and may only be created, updated, or deleted by the parent invitation's `ownerId` or an admin.
3. A `GuestWish` document at `/invitations/{invitationId}/wishes/{wishId}` must reference an existing parent invitation, use server `request.time` for `createdAt`, validate bounded `guestCount` (1..10), and cannot be modified after creation. Only the invitation owner or admin may delete spam wishes.
4. No unauthenticated or unverified user may write to `/invitations/{invitationId}`, `/photos`, or `/admins`.

## 2. Dirty Dozen Adversarial Payloads
1. **Shadow Field Injection on Invitation**: Create `/invitations/main` with extra `isAdmin: true` -> MUST return `PERMISSION_DENIED`.
2. **Identity Spoofing on Invitation**: Create `/invitations/main` with `ownerId: "victim-uid"` != `request.auth.uid` -> MUST return `PERMISSION_DENIED`.
3. **Unverified Email Write**: Update `/invitations/main` when `request.auth.token.email_verified == false` -> MUST return `PERMISSION_DENIED`.
4. **Immutable Owner Tampering**: Update `/invitations/main` changing `ownerId` -> MUST return `PERMISSION_DENIED`.
5. **Client Timestamp Forgery**: Update `/invitations/main` with custom past `updatedAt` != `request.time` -> MUST return `PERMISSION_DENIED`.
6. **ID Poisoning**: Read/write `/invitations/` + 200-char ID or invalid characters -> MUST return `PERMISSION_DENIED`.
7. **Photo Ownership Bypass**: Non-owner creates `/invitations/main/photos/hero` -> MUST return `PERMISSION_DENIED`.
8. **Orphaned Photo Write**: Create `/invitations/nonexistent/photos/hero` -> MUST return `PERMISSION_DENIED`.
9. **Oversized String / Denial-of-Wallet**: Write `loveStory` > 1200 chars or `imageUrl` > 450000 chars -> MUST return `PERMISSION_DENIED`.
10. **Wish Tampering / Update**: Guest attempts to update an existing wish -> MUST return `PERMISSION_DENIED`.
11. **Invalid Wish Guest Count**: Create wish with `guestCount: 999` or `attendance: "vip"` -> MUST return `PERMISSION_DENIED`.
12. **Self-Assigned Admin**: Authenticated non-admin creates `/admins/$(uid)` -> MUST return `PERMISSION_DENIED`.

/**
 * Security Rules Verification Suite (Phase 0 TDD Spec)
 * Verifies the "Dirty Dozen" adversarial payloads against firestore.rules.
 */

export interface SecurityTestCase {
  name: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const dirtyDozenCases: SecurityTestCase[] = [
  {
    name: '1. Shadow Field Injection on Invitation',
    operation: 'create',
    path: '/invitations/main',
    auth: { uid: 'user-1', email: 'couple@example.com', email_verified: true },
    payload: { ownerId: 'user-1', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Identity Spoofing on Invitation',
    operation: 'create',
    path: '/invitations/main',
    auth: { uid: 'attacker', email: 'a@example.com', email_verified: true },
    payload: { ownerId: 'victim-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Unverified Email Write',
    operation: 'create',
    path: '/invitations/main',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: false },
    payload: { ownerId: 'user-1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Immutable Owner Tampering',
    operation: 'update',
    path: '/invitations/main',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { ownerId: 'new-owner' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Client Timestamp Forgery',
    operation: 'update',
    path: '/invitations/main',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { updatedAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. ID Poisoning',
    operation: 'get',
    path: `/invitations/${'a'.repeat(200)}`,
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Photo Ownership Bypass',
    operation: 'create',
    path: '/invitations/main/photos/hero',
    auth: { uid: 'stranger', email: 's@example.com', email_verified: true },
    payload: { invitationId: 'main', ownerId: 'stranger', slot: 'hero' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Orphaned Photo Write',
    operation: 'create',
    path: '/invitations/nonexistent/photos/hero',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { invitationId: 'nonexistent', ownerId: 'user-1', slot: 'hero' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Oversized String / Denial-of-Wallet',
    operation: 'create',
    path: '/invitations/main/photos/hero',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { imageUrl: 'x'.repeat(500000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Wish Tampering / Update',
    operation: 'update',
    path: '/invitations/main/wishes/wish-1',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { message: 'edited' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Invalid Wish Guest Count',
    operation: 'create',
    path: '/invitations/main/wishes/wish-2',
    auth: null,
    payload: { guestCount: 999, attendance: 'vip' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Self-Assigned Admin',
    operation: 'create',
    path: '/admins/attacker-uid',
    auth: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
];

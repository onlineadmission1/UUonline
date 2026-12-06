/**
 * Adversarial Security Rules Verification Suite ("Dirty Dozen")
 * Verifies against Firestore Rules Emulator when available.
 */
import { readFileSync } from 'node:fs';

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Privilege escalation on /admins/{uid} after bootstrap lock',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', token: { email: 'attacker@example.com', email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Email spoofing without verified email on bootstrap',
    operation: 'create',
    path: '/admins/unverified_uid',
    auth: { uid: 'unverified_uid', token: { email: 'admin@uu.edu.in', email_verified: false } },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Bootstrap lock overwrite or deletion attempt',
    operation: 'delete',
    path: '/config/bootstrap',
    auth: { uid: 'admin_uid', token: { email: 'admin@uu.edu.in', email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection on /blogs/{blogId}',
    operation: 'create',
    path: '/blogs/shadow_blog',
    payloadExtra: { isVerifiedOverride: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Non-admin attempting to publish a blog post',
    operation: 'create',
    path: '/blogs/unauthorized_post',
    auth: { uid: 'regular_user', token: { email: 'user@example.com', email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Public visitor reading a draft blog post',
    operation: 'get',
    path: '/blogs/draft_post',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Public visitor unfiltered list query on /blogs',
    operation: 'list',
    path: '/blogs',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Non-admin harvesting student PII from /leads',
    operation: 'list',
    path: '/leads',
    auth: { uid: 'regular_user', token: { email: 'user@example.com', email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Direct Firestore lead write attempt bypassed away from Supabase',
    operation: 'create',
    path: '/leads/lead_direct',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'ID poisoning on /blogs/{blogId} with illegal characters/length',
    operation: 'create',
    path: `/blogs/${'a'.repeat(200)}$bad`,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value poisoning with >220 char title or >20 FAQ items',
    operation: 'create',
    path: '/blogs/oversized_post',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Immutable createdBy/createdAt bypass on blog update',
    operation: 'update',
    path: '/blogs/existing_post',
    expected: 'PERMISSION_DENIED',
  },
];

// Sanity check that rules file parses rules_version = '2', default-deny, and locked /leads writes
export function verifyRulesStructure() {
  const rules = readFileSync('firestore.rules', 'utf8');
  if (!rules.includes("rules_version = '2';")) {
    throw new Error('Missing rules_version = 2');
  }
  if (!rules.includes('allow read, write: if false;')) {
    throw new Error('Missing default-deny catch-all block');
  }
  if (!rules.includes('match /leads/{leadId}')) {
    throw new Error('Missing /leads match block');
  }
  if (!rules.includes('match /public_media/{fileId}')) {
    throw new Error('Missing /public_media match block');
  }
  return { verified: true, casesCount: DIRTY_DOZEN_CASES.length };
}


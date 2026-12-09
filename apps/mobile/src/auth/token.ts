/**
 * Demo token issuer.
 *
 * This is NOT security. It produces a structurally valid JWT (header.payload.sig)
 * with the same claim set Supabase will issue in Phase 1, so every gate, guard and
 * screen can be written against real claims from day one.
 *
 * Phase 1: delete this file, keep @/auth/Claims, and let Supabase Auth mint tokens.
 */

import type { AccessTier } from '@/data/types';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function utf8Bytes(input: string): number[] {
  const out: number[] = [];
  for (const char of input) {
    const code = char.codePointAt(0) ?? 0;
    if (code < 0x80) {
      out.push(code);
    } else if (code < 0x800) {
      out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0x10000) {
      out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      out.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    }
  }
  return out;
}

function base64Url(input: string): string {
  const bytes = utf8Bytes(input);
  let out = '';

  for (let index = 0; index < bytes.length; index += 3) {
    const b0 = bytes[index];
    const b1 = bytes[index + 1];
    const b2 = bytes[index + 2];

    out += ALPHABET[b0 >> 2];
    out += ALPHABET[((b0 & 0x03) << 4) | ((b1 ?? 0) >> 4)];
    if (b1 === undefined) break;

    out += ALPHABET[((b1 & 0x0f) << 2) | ((b2 ?? 0) >> 6)];
    if (b2 === undefined) break;

    out += ALPHABET[b2 & 0x3f];
  }

  return out;
}

export type MembershipClaim = {
  id: string;
  role: 'home' | 'away';
  status: 'pending' | 'vouched';
};

export type Claims = {
  sub: string;
  email: string;
  role: 'member' | 'vendor';
  /** limited = email confirmed only. primary = a centre vouched for them. */
  tier: AccessTier;
  center_id: string | null;
  centers: MembershipClaim[];
  iat: number;
  /** Seconds since epoch. Access token is short-lived by design. */
  exp: number;
};

export const ACCESS_TOKEN_TTL_SECONDS = 60 * 60;

export function buildClaims(input: {
  sub: string;
  email: string;
  tier: AccessTier;
  centerId: string | null;
  centers: MembershipClaim[];
}): Claims {
  const issuedAt = Math.floor(Date.now() / 1000);
  return {
    sub: input.sub,
    email: input.email,
    role: 'member',
    tier: input.tier,
    center_id: input.centerId,
    centers: input.centers,
    iat: issuedAt,
    exp: issuedAt + ACCESS_TOKEN_TTL_SECONDS,
  };
}

export function signToken(claims: Claims): string {
  const header = base64Url(JSON.stringify({ alg: 'demo-none', typ: 'JWT' }));
  const payload = base64Url(JSON.stringify(claims));
  // Placeholder signature. Structurally correct, cryptographically meaningless.
  const signature = base64Url(`demo.${claims.sub}.${claims.iat}`);
  return `${header}.${payload}.${signature}`;
}

export function isExpired(claims: Claims): boolean {
  return claims.exp * 1000 <= Date.now();
}

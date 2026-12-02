const DEFAULT_COUNTRY_CODE = '92';
const ALIAS_DOMAIN = 'users.pitchpk.app';
const E164 = /^\+[1-9]\d{7,14}$/;
const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{2,29}$/;

export type PhoneResult =
  | { ok: true; e164: string }
  | { ok: false; error: string };

export type IdentityResult =
  | {
      ok: true;
      kind: 'username' | 'phone';
      handle: string;
      emailAlias: string;
      syntheticPhone: string;
    }
  | { ok: false; error: string };

/** Deterministic 9-digit FNV-1a hash used to build a unique E.164 key for username accounts. */
function hashUsernameToDigits(username: string): string {
  let h1 = 2166136261;
  let h2 = 33554467;
  for (let i = 0; i < username.length; i += 1) {
    const code = username.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 16777619);
    h2 ^= code + i;
    h2 = Math.imul(h2, 16777619);
  }
  const partA = String(Math.abs(h1 >>> 0) % 100000).padStart(5, '0');
  const partB = String(Math.abs(h2 >>> 0) % 10000).padStart(4, '0');
  return `${partA}${partB}`;
}

export function normalizePhone(input: string): PhoneResult {
  const raw = (input ?? '').trim();
  if (!raw) {
    return { ok: false, error: 'Enter a valid number.' };
  }

  const hasPlus = raw.startsWith('+');
  const digits = raw.replace(/\D/g, '');
  if (!digits) {
    return { ok: false, error: 'Enter digits for a phone number.' };
  }

  let candidate: string;
  if (hasPlus) {
    candidate = `+${digits}`;
  } else if (digits.startsWith('00')) {
    candidate = `+${digits.slice(2)}`;
  } else if (digits.startsWith('0')) {
    candidate = `+${DEFAULT_COUNTRY_CODE}${digits.slice(1)}`;
  } else if (digits.startsWith(DEFAULT_COUNTRY_CODE) && digits.length >= 11) {
    candidate = `+${digits}`;
  } else if (digits.length === 10 && digits.startsWith('3')) {
    candidate = `+${DEFAULT_COUNTRY_CODE}${digits}`;
  } else {
    candidate = `+${digits}`;
  }

  if (!E164.test(candidate)) {
    return { ok: false, error: 'Enter a valid mobile number.' };
  }

  return { ok: true, e164: candidate };
}

/**
 * Resolves a simple username (e.g. "asad_pk") or legacy mobile number
 * into the Supabase auth alias and E.164 key expected by the database trigger.
 */
export function normalizeIdentifier(input: string): IdentityResult {
  const raw = (input ?? '').trim();
  if (!raw) {
    return { ok: false, error: 'Enter your username.' };
  }

  // Legacy phone account support if the user types digits or starts with '+'
  if (/^[+\d][\d\s-]{6,}$/.test(raw)) {
    const parsed = normalizePhone(raw);
    if (!parsed.ok) return parsed;
    return {
      ok: true,
      kind: 'phone',
      handle: parsed.e164,
      emailAlias: phoneToAuthAlias(parsed.e164),
      syntheticPhone: parsed.e164,
    };
  }

  const clean = raw.replace(/^@+/, '').toLowerCase();
  if (!USERNAME_PATTERN.test(clean)) {
    return {
      ok: false,
      error: 'Use 3 to 30 letters, numbers, dots, underscores, or hyphens.',
    };
  }

  const digits = hashUsernameToDigits(clean);
  return {
    ok: true,
    kind: 'username',
    handle: clean,
    emailAlias: `${clean}@${ALIAS_DOMAIN}`,
    syntheticPhone: `+9239${digits}`,
  };
}

export function phoneToAuthAlias(e164: string): string {
  return `${e164.replace(/^\+/, '')}@${ALIAS_DOMAIN}`;
}

export function formatPhone(e164: string | null | undefined): string {
  if (!e164) return '';
  if (e164.startsWith('+9239')) return '';
  const match = /^\+(\d{1,3})(\d{3})(\d+)$/.exec(e164);
  if (!match) return e164;
  return `+${match[1]} ${match[2]} ${match[3]}`;
}

export function formatMemberHandle(
  phone: string | null | undefined,
  fullName?: string | null,
): string {
  const cleanPhone = formatPhone(phone);
  if (cleanPhone) return cleanPhone;
  const slug = (fullName ?? 'member')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 18);
  return `@${slug || 'member'}`;
}

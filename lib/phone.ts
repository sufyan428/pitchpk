/**
 * Phone numbers are the account identifier on PitchPK.
 *
 * Supabase Auth needs an email or a verified phone channel to hold a
 * password. Verified phone requires a paid SMS provider, so accounts are
 * stored against a deterministic alias derived from the number. The alias
 * is never shown, never mailed to, and never entered by a user — it is an
 * internal key. The number the human typed is normalised to E.164 and
 * stored on `profiles.phone_number`, which is unique and immutable.
 */

const DEFAULT_COUNTRY_CODE = '92'; // Pakistan
const ALIAS_DOMAIN = 'users.pitchpk.app';

/** E.164: a leading '+', a non-zero country digit, then 7-14 more digits. */
const E164 = /^\+[1-9]\d{7,14}$/;

export type PhoneResult =
  | { ok: true; e164: string }
  | { ok: false; error: string };

/**
 * Normalises the many ways a Pakistani number gets typed into E.164.
 *
 * Accepts: `0300 1234567`, `03001234567`, `3001234567`, `92 300 1234567`,
 * `0092...`, `+92-300-1234567`, and any already-valid international number.
 */
export function normalizePhone(input: string): PhoneResult {
  const raw = (input ?? '').trim();
  if (!raw) {
    return { ok: false, error: 'Enter your mobile number.' };
  }

  const hasPlus = raw.startsWith('+');
  let digits = raw.replace(/\D/g, '');

  if (!digits) {
    return { ok: false, error: 'That mobile number contains no digits.' };
  }

  let candidate: string;

  if (hasPlus) {
    candidate = `+${digits}`;
  } else if (digits.startsWith('00')) {
    candidate = `+${digits.slice(2)}`;
  } else if (digits.startsWith('0')) {
    // Local format: drop the trunk zero and apply the default country code.
    candidate = `+${DEFAULT_COUNTRY_CODE}${digits.slice(1)}`;
  } else if (digits.startsWith(DEFAULT_COUNTRY_CODE) && digits.length >= 11) {
    candidate = `+${digits}`;
  } else if (digits.length === 10 && digits.startsWith('3')) {
    // Pakistani mobile typed without the trunk zero.
    candidate = `+${DEFAULT_COUNTRY_CODE}${digits}`;
  } else {
    candidate = `+${digits}`;
  }

  if (!E164.test(candidate)) {
    return {
      ok: false,
      error: 'Enter a valid mobile number, for example 0300 1234567.',
    };
  }

  return { ok: true, e164: candidate };
}

/** Internal Supabase Auth alias for a normalised number. Never user-facing. */
export function phoneToAuthAlias(e164: string): string {
  return `${e164.replace(/^\+/, '')}@${ALIAS_DOMAIN}`;
}

/** Renders `+923001234567` as `+92 300 1234567`. */
export function formatPhone(e164: string | null | undefined): string {
  if (!e164) return '';
  const match = /^\+(\d{1,3})(\d{3})(\d+)$/.exec(e164);
  if (!match) return e164;
  return `+${match[1]} ${match[2]} ${match[3]}`;
}

/**
 * Turns backend failures into something a founder or investor can act on.
 *
 * Raw Postgres / GoTrue strings leak schema details and read like a stack
 * trace, so every user-visible surface goes through here.
 */

const MESSAGE_MAP: ReadonlyArray<[RegExp, string]> = [
  [
    /user already registered|already been registered|duplicate key.*(profiles_phone_number_key|users_email)/i,
    'An account already exists for this mobile number. Sign in instead.',
  ],
  [
    /invalid login credentials/i,
    'That mobile number and password do not match. Check both and try again.',
  ],
  [
    /password should be at least/i,
    'Your password must be at least 8 characters long.',
  ],
  [
    /email address .* is invalid/i,
    'That mobile number is not in a format we can register.',
  ],
  [
    /over_email_send_rate_limit|rate limit|too many requests/i,
    'Too many attempts. Wait a minute and try again.',
  ],
  [
    /complete your investor profile/i,
    'Complete your investor profile before opening a deal room.',
  ],
  [
    /row-level security|violates row-level security policy|permission denied/i,
    'You do not have permission to do that.',
  ],
  [
    /profiles_phone_number_format/i,
    'Enter a valid mobile number, for example 0300 1234567.',
  ],
  [
    /profiles_full_name_len/i,
    'Your name must be between 2 and 80 characters.',
  ],
  [
    /pitch_rooms_pitch_investor_key/i,
    'You already have a deal room open for this pitch.',
  ],
  [/failed to fetch|networkerror|network request failed/i, 'Network problem. Check your connection and try again.'],
];

export function toUserMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  const raw =
    typeof error === 'string'
      ? error
      : error instanceof Error
        ? error.message
        : typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message: unknown }).message)
          : '';

  if (!raw) return fallback;

  for (const [pattern, message] of MESSAGE_MAP) {
    if (pattern.test(raw)) return message;
  }

  // Postgres RAISE messages from our own RPCs are already written for users.
  if (/^[A-Z]/.test(raw) && raw.length < 160 && !raw.includes('"')) {
    return raw;
  }

  return fallback;
}

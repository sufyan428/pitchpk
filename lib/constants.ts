export const PITCH_CATEGORIES = [
  'Fintech',
  'Agritech',
  'SaaS',
  'Health',
  'Education',
  'E-commerce',
  'Logistics',
  'Clean Energy',
  'Food',
  'Real Estate',
  'Other',
] as const;

export type PitchCategory = (typeof PITCH_CATEGORIES)[number];

export const FOUNDER_COMMITMENTS = [
  { value: 'full_time_founder', label: 'Full-time founder' },
  { value: 'working_professional', label: 'Working professional' },
  { value: 'student', label: 'Student / researcher' },
] as const;

export const MIN_PASSWORD_LENGTH = 8;

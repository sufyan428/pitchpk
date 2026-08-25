/**
 * Domain-level types.
 *
 * `types/supabase.ts` mirrors the raw schema (every text column is `string`).
 * This module narrows the columns that are really enums and names the shapes
 * the UI actually consumes, so components stop reaching for `as any`.
 */

import type { Tables } from '@/types/supabase';

export type ProfileRole = 'pitcher' | 'investor';
export type PitchVisibility = 'public' | 'investors_only';
export type PitchStatus = 'draft' | 'published' | 'closed';
export type IdeaType = 'new' | 'existing';
export type TeamType = 'individual' | 'team';
export type RoomStatus = 'active' | 'closed';
export type MediaType = 'image' | 'audio' | 'file';
export type EmploymentStatus = 'employee' | 'business_owner';

/** The columns every signed-in user may read about anybody else. */
export type PublicProfile = Pick<
  Tables<'profiles'>,
  | 'id'
  | 'full_name'
  | 'avatar_url'
  | 'bio'
  | 'website_url'
  | 'social_links'
  | 'is_profile_completed'
  | 'created_at'
> & { role: ProfileRole };

/** The viewer's own profile, including PII withheld from other users. */
export type SessionProfile = PublicProfile & {
  phone_number: string | null;
  updated_at: string;
};

export type Pitch = Omit<
  Tables<'pitches'>,
  'visibility' | 'status' | 'idea_type' | 'team_type'
> & {
  visibility: PitchVisibility;
  status: PitchStatus;
  idea_type: IdeaType;
  team_type: TeamType;
};

/** A pitch joined with its founder, as the browse and detail views load it. */
export type PitchWithFounder = Pitch & {
  founder: Pick<PublicProfile, 'id' | 'full_name' | 'avatar_url' | 'bio'> | null;
};

export type InvestorDetails = Tables<'investor_details'> & {
  employment_status: EmploymentStatus;
};

export type InvestorProfile = PublicProfile & {
  investor_details: InvestorDetails | null;
};

export type PitchRoom = Omit<Tables<'pitch_rooms'>, 'status'> & {
  status: RoomStatus;
};

export type PitchRoomWithParties = PitchRoom & {
  pitch: Pick<Pitch, 'id' | 'business_name' | 'category'> | null;
  investor: Pick<PublicProfile, 'id' | 'full_name' | 'avatar_url'> | null;
  pitcher: Pick<PublicProfile, 'id' | 'full_name' | 'avatar_url'> | null;
};

export type Message = Omit<Tables<'messages'>, 'media_type'> & {
  media_type: MediaType | null;
};

export type CommunityPost = Tables<'community_posts'> & {
  author: Pick<PublicProfile, 'id' | 'full_name' | 'avatar_url' | 'role'> | null;
  liked_by_me?: boolean;
};

export type ScheduledMeeting = Tables<'scheduled_meetings'>;

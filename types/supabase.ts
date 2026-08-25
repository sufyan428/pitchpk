/**
 * Generated from the live schema via the Supabase MCP server
 * (`generate_typescript_types`). Regenerate after every migration rather
 * than hand-editing.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '14.4';
  };
  public: {
    Tables: {
      community_posts: {
        Row: {
          author_id: string;
          content: string;
          created_at: string;
          id: string;
          likes_count: number;
        };
        Insert: {
          author_id: string;
          content: string;
          created_at?: string;
          id?: string;
          likes_count?: number;
        };
        Update: {
          author_id?: string;
          content?: string;
          created_at?: string;
          id?: string;
          likes_count?: number;
        };
        Relationships: [];
      };
      investor_details: {
        Row: {
          created_at: string;
          employment_status: string;
          experience_years: number | null;
          id: string;
          investment_interests: string[] | null;
          organization_name: string;
        };
        Insert: {
          created_at?: string;
          employment_status: string;
          experience_years?: number | null;
          id: string;
          investment_interests?: string[] | null;
          organization_name: string;
        };
        Update: {
          created_at?: string;
          employment_status?: string;
          experience_years?: number | null;
          id?: string;
          investment_interests?: string[] | null;
          organization_name?: string;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          content: string | null;
          created_at: string;
          id: string;
          media_type: string | null;
          media_url: string | null;
          room_id: string;
          sender_id: string;
        };
        Insert: {
          content?: string | null;
          created_at?: string;
          id?: string;
          media_type?: string | null;
          media_url?: string | null;
          room_id: string;
          sender_id: string;
        };
        Update: {
          content?: string | null;
          created_at?: string;
          id?: string;
          media_type?: string | null;
          media_url?: string | null;
          room_id?: string;
          sender_id?: string;
        };
        Relationships: [];
      };
      pitch_media: {
        Row: {
          created_at: string;
          file_type: string;
          file_url: string;
          id: string;
          pitch_id: string;
        };
        Insert: {
          created_at?: string;
          file_type: string;
          file_url: string;
          id?: string;
          pitch_id: string;
        };
        Update: {
          created_at?: string;
          file_type?: string;
          file_url?: string;
          id?: string;
          pitch_id?: string;
        };
        Relationships: [];
      };
      pitch_rooms: {
        Row: {
          closed_at: string | null;
          created_at: string;
          id: string;
          investor_id: string;
          pitch_id: string;
          pitcher_id: string;
          status: string | null;
        };
        Insert: {
          closed_at?: string | null;
          created_at?: string;
          id?: string;
          investor_id: string;
          pitch_id: string;
          pitcher_id: string;
          status?: string | null;
        };
        Update: {
          closed_at?: string | null;
          created_at?: string;
          id?: string;
          investor_id?: string;
          pitch_id?: string;
          pitcher_id?: string;
          status?: string | null;
        };
        Relationships: [];
      };
      pitch_views: {
        Row: { pitch_id: string; viewed_at: string; viewer_id: string };
        Insert: { pitch_id: string; viewed_at?: string; viewer_id: string };
        Update: { pitch_id?: string; viewed_at?: string; viewer_id?: string };
        Relationships: [];
      };
      pitches: {
        Row: {
          business_name: string;
          category: string;
          created_at: string;
          current_status: string | null;
          description: string;
          equity_offered: number;
          funding_amount: number;
          id: string;
          idea_type: string;
          investor_ask: string;
          pitcher_id: string;
          potential_growth: string;
          problem_solved: string;
          revenue_model: string | null;
          status: string | null;
          team_details: string | null;
          team_type: string;
          traction_details: string | null;
          updated_at: string;
          views_count: number | null;
          visibility: string | null;
          website_url: string | null;
          why_us: string;
        };
        Insert: {
          business_name: string;
          category: string;
          created_at?: string;
          current_status?: string | null;
          description: string;
          equity_offered: number;
          funding_amount: number;
          id?: string;
          idea_type: string;
          investor_ask: string;
          pitcher_id: string;
          potential_growth: string;
          problem_solved: string;
          revenue_model?: string | null;
          status?: string | null;
          team_details?: string | null;
          team_type: string;
          traction_details?: string | null;
          updated_at?: string;
          views_count?: number | null;
          visibility?: string | null;
          website_url?: string | null;
          why_us: string;
        };
        Update: {
          business_name?: string;
          category?: string;
          created_at?: string;
          current_status?: string | null;
          description?: string;
          equity_offered?: number;
          funding_amount?: number;
          id?: string;
          idea_type?: string;
          investor_ask?: string;
          pitcher_id?: string;
          potential_growth?: string;
          problem_solved?: string;
          revenue_model?: string | null;
          status?: string | null;
          team_details?: string | null;
          team_type?: string;
          traction_details?: string | null;
          updated_at?: string;
          views_count?: number | null;
          visibility?: string | null;
          website_url?: string | null;
          why_us?: string;
        };
        Relationships: [];
      };
      post_likes: {
        Row: { created_at: string; post_id: string; user_id: string };
        Insert: { created_at?: string; post_id: string; user_id: string };
        Update: { created_at?: string; post_id?: string; user_id?: string };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          email: string | null;
          full_name: string | null;
          id: string;
          is_profile_completed: boolean | null;
          phone_number: string | null;
          role: string;
          social_links: Json | null;
          updated_at: string;
          website_url: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          email?: string | null;
          full_name?: string | null;
          id: string;
          is_profile_completed?: boolean | null;
          phone_number?: string | null;
          role: string;
          social_links?: Json | null;
          updated_at?: string;
          website_url?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          email?: string | null;
          full_name?: string | null;
          id?: string;
          is_profile_completed?: boolean | null;
          phone_number?: string | null;
          role?: string;
          social_links?: Json | null;
          updated_at?: string;
          website_url?: string | null;
        };
        Relationships: [];
      };
      scheduled_meetings: {
        Row: {
          agenda: string | null;
          created_at: string;
          created_by: string | null;
          id: string;
          investor_id: string;
          meeting_time: string;
          room_id: string;
          status: string | null;
        };
        Insert: {
          agenda?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          investor_id: string;
          meeting_time: string;
          room_id: string;
          status?: string | null;
        };
        Update: {
          agenda?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          investor_id?: string;
          meeting_time?: string;
          room_id?: string;
          status?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      complete_investor_profile: {
        Args: {
          p_bio: string;
          p_employment_status: string;
          p_experience_years: number;
          p_investment_interests: string[];
          p_organization_name: string;
          p_website_url: string;
        };
        Returns: undefined;
      };
      has_role: { Args: { p_role: string }; Returns: boolean };
      is_active_room_member: { Args: { p_room_id: string }; Returns: boolean };
      is_room_member: { Args: { p_room_id: string }; Returns: boolean };
      is_verified_investor: { Args: never; Returns: boolean };
      my_profile: {
        Args: never;
        Returns: {
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          full_name: string | null;
          id: string;
          is_profile_completed: boolean;
          phone_number: string | null;
          role: string;
          social_links: Json;
          updated_at: string;
          website_url: string | null;
        }[];
      };
      open_pitch_room: { Args: { p_pitch_id: string }; Returns: string };
      platform_stats: {
        Args: never;
        Returns: { live_pitches: number; verified_investors: number }[];
      };
      record_pitch_view: { Args: { p_pitch_id: string }; Returns: undefined };
      schedule_meeting: {
        Args: { p_agenda: string; p_meeting_time: string; p_room_id: string };
        Returns: string;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

type PublicSchema = Database['public'];

export type Tables<T extends keyof PublicSchema['Tables']> =
  PublicSchema['Tables'][T]['Row'];

export type TablesInsert<T extends keyof PublicSchema['Tables']> =
  PublicSchema['Tables'][T]['Insert'];

export type TablesUpdate<T extends keyof PublicSchema['Tables']> =
  PublicSchema['Tables'][T]['Update'];

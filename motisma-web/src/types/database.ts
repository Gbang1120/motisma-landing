export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          user_id: string;
          username: string;
          display_name: string | null;
          avatar_url: string | null;
          country_code: string;
          region: string | null;
          city: string | null;
          preferred_language: string;
          deck_language: string;
          player_type: string;
          league_id: string | null;
          bio: string | null;
          elo_standard: number;
          elo_expanded: number;
          rank_standard: string;
          rank_expanded: string;
          total_matches: number;
          total_wins: number;
          total_losses: number;
          current_win_streak: number;
          best_win_streak: number;
          matches_this_month: number;
          profile_visibility: string;
          voice_enabled: boolean;
          trust_score: number;
          is_banned: boolean;
          ban_reason: string | null;
          ban_until: string | null;
          onboarding_completed: boolean;
          last_active_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          username: string;
          display_name?: string | null;
          avatar_url?: string | null;
          country_code?: string;
          region?: string | null;
          city?: string | null;
          preferred_language?: string;
          deck_language?: string;
          player_type?: string;
          league_id?: string | null;
          bio?: string | null;
          elo_standard?: number;
          elo_expanded?: number;
          rank_standard?: string;
          rank_expanded?: string;
          total_matches?: number;
          total_wins?: number;
          total_losses?: number;
          current_win_streak?: number;
          best_win_streak?: number;
          matches_this_month?: number;
          profile_visibility?: string;
          voice_enabled?: boolean;
          trust_score?: number;
          is_banned?: boolean;
          ban_reason?: string | null;
          ban_until?: string | null;
          onboarding_completed?: boolean;
          last_active_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string | null;
          avatar_url?: string | null;
          country_code?: string;
          region?: string | null;
          city?: string | null;
          preferred_language?: string;
          deck_language?: string;
          bio?: string | null;
          profile_visibility?: string;
          voice_enabled?: boolean;
          onboarding_completed?: boolean;
        };
      };
      leagues: {
        Row: {
          id: string;
          league_name: string;
          description: string | null;
          country_code: string;
          region: string | null;
          city: string;
          organizer_user_id: string | null;
          logo_url: string | null;
          website_url: string | null;
          discord_url: string | null;
          subscription_tier: string;
          member_count: number;
          is_verified: boolean;
          latitude: number | null;
          longitude: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          league_name: string;
          description?: string | null;
          country_code: string;
          region?: string | null;
          city: string;
          organizer_user_id?: string | null;
          logo_url?: string | null;
          website_url?: string | null;
          discord_url?: string | null;
          subscription_tier?: string;
          member_count?: number;
          is_verified?: boolean;
          latitude?: number | null;
          longitude?: number | null;
        };
        Update: {
          league_name?: string;
          description?: string | null;
          logo_url?: string | null;
          website_url?: string | null;
          discord_url?: string | null;
        };
      };
      decks: {
        Row: {
          id: string;
          user_id: string;
          deck_name: string;
          format: string;
          archetype: string | null;
          card_language: string;
          deck_list: Json;
          total_cards: number;
          is_validated: boolean;
          validation_errors: Json | null;
          validated_at: string | null;
          total_matches: number;
          total_wins: number;
          win_rate: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          deck_name: string;
          format?: string;
          archetype?: string | null;
          card_language?: string;
          deck_list?: Json;
          total_cards?: number;
          is_validated?: boolean;
          validation_errors?: Json | null;
          validated_at?: string | null;
          total_matches?: number;
          total_wins?: number;
          win_rate?: number;
          is_active?: boolean;
        };
        Update: {
          deck_name?: string;
          format?: string;
          archetype?: string | null;
          card_language?: string;
          deck_list?: Json;
          total_cards?: number;
          is_active?: boolean;
        };
      };
      matches: {
        Row: {
          id: string;
          player1_id: string;
          player2_id: string;
          player1_deck_id: string | null;
          player2_deck_id: string | null;
          winner_id: string | null;
          result: string;
          format: string;
          match_type: string;
          match_duration_seconds: number | null;
          total_turns: number | null;
          player1_elo_before: number | null;
          player1_elo_after: number | null;
          player2_elo_before: number | null;
          player2_elo_after: number | null;
          elo_change: number | null;
          player1_confirmed: boolean;
          player2_confirmed: boolean;
          player1_reported_winner: string | null;
          player2_reported_winner: string | null;
          ai_confidence_score: number;
          flagged_for_review: boolean;
          review_status: string | null;
          review_notes: string | null;
          lobby_code: string | null;
          lobby_status: string;
          video_url: string | null;
          match_log: Json;
          created_at: string;
          started_at: string | null;
          ended_at: string | null;
        };
        Insert: {
          id?: string;
          player1_id: string;
          player2_id: string;
          player1_deck_id?: string | null;
          player2_deck_id?: string | null;
          format?: string;
          match_type?: string;
          lobby_code?: string | null;
        };
        Update: {
          player1_deck_id?: string | null;
          player2_deck_id?: string | null;
          lobby_status?: string;
        };
      };
      waitlist: {
        Row: {
          id: string;
          email: string;
          country_code: string | null;
          city: string | null;
          preferred_format: string | null;
          preferred_language: string;
          referral_code: string | null;
          referred_by: string | null;
          created_at: string;
          confirmed: boolean;
          confirmation_token: string | null;
        };
        Insert: {
          email: string;
          country_code?: string | null;
          city?: string | null;
          preferred_format?: string | null;
          preferred_language?: string;
          referral_code?: string | null;
          referred_by?: string | null;
        };
        Update: {
          confirmed?: boolean;
        };
      };
      blog_posts: {
        Row: {
          id: string;
          slug: string;
          locale: string;
          title: string;
          excerpt: string | null;
          content: string;
          cover_image_url: string | null;
          author: string;
          tags: string[] | null;
          published: boolean;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          slug: string;
          locale?: string;
          title: string;
          excerpt?: string | null;
          content: string;
          cover_image_url?: string | null;
          author?: string;
          tags?: string[] | null;
          published?: boolean;
          published_at?: string | null;
        };
        Update: {
          title?: string;
          excerpt?: string | null;
          content?: string;
          cover_image_url?: string | null;
          tags?: string[] | null;
          published?: boolean;
          published_at?: string | null;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string | null;
          data: Json | null;
          read: boolean;
          created_at: string;
        };
        Insert: {
          user_id: string;
          type: string;
          title: string;
          body?: string | null;
          data?: Json | null;
        };
        Update: {
          read?: boolean;
        };
      };
      linked_accounts: {
        Row: {
          id: string;
          user_id: string;
          platform: "twitch" | "kick" | "discord";
          platform_user_id: string;
          platform_username: string;
          platform_display_name: string | null;
          platform_avatar_url: string | null;
          access_token: string | null;
          refresh_token: string | null;
          token_expires_at: string | null;
          is_live: boolean;
          stream_url: string | null;
          connected_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          platform: "twitch" | "kick" | "discord";
          platform_user_id: string;
          platform_username: string;
          platform_display_name?: string | null;
          platform_avatar_url?: string | null;
          access_token?: string | null;
          refresh_token?: string | null;
          token_expires_at?: string | null;
          is_live?: boolean;
          stream_url?: string | null;
        };
        Update: {
          platform_username?: string;
          platform_display_name?: string | null;
          platform_avatar_url?: string | null;
          access_token?: string | null;
          refresh_token?: string | null;
          token_expires_at?: string | null;
          is_live?: boolean;
          stream_url?: string | null;
          updated_at?: string;
        };
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          reported_user_id: string | null;
          match_id: string | null;
          reason: string;
          description: string | null;
          evidence_urls: string[] | null;
          status: string;
          admin_notes: string | null;
          resolved_at: string | null;
          created_at: string;
        };
        Insert: {
          reporter_id: string;
          reported_user_id?: string | null;
          match_id?: string | null;
          reason: string;
          description?: string | null;
          evidence_urls?: string[] | null;
        };
        Update: {
          status?: string;
          admin_notes?: string | null;
          resolved_at?: string | null;
        };
      };
    };
    Views: {
      leaderboard_standard: {
        Row: {
          user_id: string;
          username: string;
          display_name: string | null;
          avatar_url: string | null;
          country_code: string;
          city: string | null;
          elo: number;
          rank: string;
          total_matches: number;
          total_wins: number;
          win_rate: number;
          global_rank: number;
          country_rank: number;
          city_rank: number;
        };
      };
    };
    Functions: {
      [key: string]: {
        Args: Record<string, unknown>;
        Returns: unknown;
      };
    };
    Enums: Record<string, never>;
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Deck = Database["public"]["Tables"]["decks"]["Row"];
export type Match = Database["public"]["Tables"]["matches"]["Row"];
export type LeaderboardEntry =
  Database["public"]["Views"]["leaderboard_standard"]["Row"];
export type Notification =
  Database["public"]["Tables"]["notifications"]["Row"];
export type BlogPost = Database["public"]["Tables"]["blog_posts"]["Row"];
export type LinkedAccount = Database["public"]["Tables"]["linked_accounts"]["Row"];

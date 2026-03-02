export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      roles: {
        Row: {
          id: string;
          code: 'admin' | 'moderator' | 'member';
          name_ar: string;
          name_en: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: 'admin' | 'moderator' | 'member';
          name_ar: string;
          name_en: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['roles']['Insert']>;
        Relationships: [];
      };
      users: {
        Row: {
          id: string;
          full_name: string | null;
          email: string;
          role_id: string;
          locale: 'ar-EG' | 'en';
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email: string;
          role_id: string;
          locale?: 'ar-EG' | 'en';
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          slug: string;
          name_ar: string;
          name_en: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name_ar: string;
          name_en: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['categories']['Insert']>;
        Relationships: [];
      };
      apps: {
        Row: {
          id: string;
          slug: string;
          name_ar: string;
          name_en: string;
          short_description_ar: string;
          short_description_en: string;
          full_description_ar: string;
          full_description_en: string;
          category_id: string;
          version: string;
          source_license: string;
          is_open_source: boolean;
          is_premium: boolean;
          is_featured: boolean;
          moderation_status: 'pending' | 'approved' | 'rejected';
          published_at: string | null;
          author_id: string;
          file_url: string;
          cover_image_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name_ar: string;
          name_en: string;
          short_description_ar: string;
          short_description_en: string;
          full_description_ar: string;
          full_description_en: string;
          category_id: string;
          version: string;
          source_license: string;
          is_open_source?: boolean;
          is_premium?: boolean;
          is_featured?: boolean;
          moderation_status?: 'pending' | 'approved' | 'rejected';
          published_at?: string | null;
          author_id: string;
          file_url: string;
          cover_image_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['apps']['Insert']>;
        Relationships: [];
      };
      tutorials: {
        Row: {
          id: string;
          slug: string;
          title_ar: string;
          title_en: string;
          excerpt_ar: string;
          excerpt_en: string;
          body_ar: string;
          body_en: string;
          is_premium: boolean;
          moderation_status: 'pending' | 'approved' | 'rejected';
          author_id: string;
          category_id: string;
          cover_image_url: string | null;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title_ar: string;
          title_en: string;
          excerpt_ar: string;
          excerpt_en: string;
          body_ar: string;
          body_en: string;
          is_premium?: boolean;
          moderation_status?: 'pending' | 'approved' | 'rejected';
          author_id: string;
          category_id: string;
          cover_image_url?: string | null;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['tutorials']['Insert']>;
        Relationships: [];
      };
      downloads: {
        Row: {
          id: string;
          app_id: string;
          user_id: string | null;
          guest_identifier: string | null;
          ip_hash: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          app_id: string;
          user_id?: string | null;
          guest_identifier?: string | null;
          ip_hash?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['downloads']['Insert']>;
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          tier: 'basic' | 'pro' | 'enterprise';
          status: 'active' | 'canceled' | 'past_due' | 'incomplete';
          provider: 'stripe';
          provider_subscription_id: string | null;
          current_period_start: string | null;
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          tier: 'basic' | 'pro' | 'enterprise';
          status: 'active' | 'canceled' | 'past_due' | 'incomplete';
          provider?: 'stripe';
          provider_subscription_id?: string | null;
          current_period_start?: string | null;
          current_period_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['subscriptions']['Insert']>;
        Relationships: [];
      };
      ads: {
        Row: {
          id: string;
          title: string;
          placement: 'home_top' | 'sidebar' | 'content_inline';
          image_url: string;
          target_url: string;
          is_active: boolean;
          starts_at: string | null;
          ends_at: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          placement: 'home_top' | 'sidebar' | 'content_inline';
          image_url: string;
          target_url: string;
          is_active?: boolean;
          starts_at?: string | null;
          ends_at?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['ads']['Insert']>;
        Relationships: [];
      };
      analytics: {
        Row: {
          id: string;
          event_name: string;
          user_id: string | null;
          payload: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_name: string;
          user_id?: string | null;
          payload?: Json;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['analytics']['Insert']>;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: {
          uid?: string;
        };
        Returns: boolean;
      };
      is_moderator_or_admin: {
        Args: {
          uid?: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: 'admin' | 'moderator' | 'member';
      moderation_status: 'pending' | 'approved' | 'rejected';
      subscription_status: 'active' | 'canceled' | 'past_due' | 'incomplete';
      subscription_tier: 'basic' | 'pro' | 'enterprise';
      ad_placement: 'home_top' | 'sidebar' | 'content_inline';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};


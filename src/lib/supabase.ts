import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Database {
  public: {
    Tables: {
      rooms: {
        Row: {
          id: string;
          name: string;
          description: string;
          is_private: boolean;
          theme: {
            primary: string;
            secondary: string;
            accent: string;
          };
          created_at: string;
          created_by: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string;
          is_private?: boolean;
          theme?: {
            primary: string;
            secondary: string;
            accent: string;
          };
          created_at?: string;
          created_by?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string;
          is_private?: boolean;
          theme?: {
            primary: string;
            secondary: string;
            accent: string;
          };
          created_at?: string;
          created_by?: string | null;
        };
      };
      messages: {
        Row: {
          id: string;
          content: string;
          type: 'text' | 'image' | 'video' | 'voice';
          media_url: string | null;
          room_id: string;
          user_id: string | null;
          user_name: string;
          user_avatar: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          content: string;
          type?: 'text' | 'image' | 'video' | 'voice';
          media_url?: string | null;
          room_id: string;
          user_id?: string | null;
          user_name: string;
          user_avatar: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          content?: string;
          type?: 'text' | 'image' | 'video' | 'voice';
          media_url?: string | null;
          room_id?: string;
          user_id?: string | null;
          user_name?: string;
          user_avatar?: string;
          created_at?: string;
        };
      };
      room_members: {
        Row: {
          room_id: string;
          user_id: string;
          joined_at: string;
        };
        Insert: {
          room_id: string;
          user_id: string;
          joined_at?: string;
        };
        Update: {
          room_id?: string;
          user_id?: string;
          joined_at?: string;
        };
      };
    };
  };
}
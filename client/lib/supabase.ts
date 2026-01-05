import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface ProfileImage {
  id: string;
  user_id: string;
  image_url: string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  display_name: string;
  avatar_type: string;
  notifications_enabled: boolean;
  profile_image_url: string | null;
  created_at: string;
  updated_at: string;
}

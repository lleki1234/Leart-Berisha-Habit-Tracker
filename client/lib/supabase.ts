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
  id?: string;
  user_id: string;
  display_name: string;
  avatar_type: string;
  notifications_enabled: boolean;
  profile_image_url: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface HabitLocationRecord {
  address: string;
  latitude?: number;
  longitude?: number;
}

export interface HabitRecord {
  id?: string;
  user_id: string;
  habit_id: string;
  name: string;
  category: string;
  notes: string;
  location: string;
  location_data?: HabitLocationRecord;
  completion_history: any;
  current_streak: number;
  best_streak: number;
  created_at?: string;
  updated_at?: string;
}

export async function saveUserProfile(profile: UserProfile): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .upsert(
      { 
        ...profile,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'user_id' }
    )
    .select()
    .single();
  
  if (error) {
    console.error('Error saving profile:', error);
    return null;
  }
  return data;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching profile:', error);
  }
  return data;
}

export async function saveHabits(userId: string, habits: HabitRecord[]): Promise<boolean> {
  const habitsWithUser = habits.map(h => ({
    ...h,
    user_id: userId,
    updated_at: new Date().toISOString()
  }));

  const { error } = await supabase
    .from('habits')
    .upsert(habitsWithUser, { onConflict: 'habit_id' });
  
  if (error) {
    if (error.code === 'PGRST204' && error.message.includes('location_data')) {
      const habitsWithoutLocationData = habitsWithUser.map(({ location_data, ...rest }) => rest);
      const { error: retryError } = await supabase
        .from('habits')
        .upsert(habitsWithoutLocationData, { onConflict: 'habit_id' });
      if (retryError) {
        console.error('Error saving habits (retry):', retryError);
        return false;
      }
      return true;
    }
    console.error('Error saving habits:', error);
    return false;
  }
  return true;
}

export async function getHabits(userId: string): Promise<HabitRecord[]> {
  const { data, error } = await supabase
    .from('habits')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  
  if (error) {
    console.error('Error fetching habits:', error);
    return [];
  }
  return data || [];
}

export async function deleteHabitFromSupabase(habitId: string): Promise<boolean> {
  const { error } = await supabase
    .from('habits')
    .delete()
    .eq('habit_id', habitId);
  
  if (error) {
    console.error('Error deleting habit:', error);
    return false;
  }
  return true;
}

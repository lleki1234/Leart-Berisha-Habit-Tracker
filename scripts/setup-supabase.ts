import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function setupSupabase() {
  console.log('Setting up Supabase...');
  console.log('Supabase URL:', supabaseUrl);

  try {
    console.log('\n1. Checking/Creating profile-images storage bucket...');
    
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      console.log('Note: Cannot list buckets with anon key (this is expected)');
      console.log('The storage bucket needs to be created manually in the Supabase dashboard.');
    } else {
      const bucketExists = buckets?.some(b => b.name === 'profile-images');
      
      if (bucketExists) {
        console.log('   Storage bucket "profile-images" already exists');
      } else {
        const { data, error } = await supabase.storage.createBucket('profile-images', {
          public: true,
          fileSizeLimit: 5242880,
        });
        
        if (error) {
          console.log('   Could not create bucket:', error.message);
          console.log('   Please create it manually in the Supabase dashboard');
        } else {
          console.log('   Created storage bucket "profile-images"');
        }
      }
    }

    console.log('\n2. Creating profile_images table...');
    
    const { error: tableError } = await supabase.rpc('exec_sql', {
      sql_query: `
        CREATE TABLE IF NOT EXISTS profile_images (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id TEXT NOT NULL UNIQUE,
          image_url TEXT NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        
        CREATE INDEX IF NOT EXISTS idx_profile_images_user_id ON profile_images(user_id);
      `
    });

    if (tableError) {
      console.log('   Note: Could not create table via RPC (this requires service role key)');
      console.log('   Please run the following SQL in your Supabase SQL Editor:');
      console.log(`
        CREATE TABLE IF NOT EXISTS profile_images (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id TEXT NOT NULL UNIQUE,
          image_url TEXT NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        
        CREATE INDEX IF NOT EXISTS idx_profile_images_user_id ON profile_images(user_id);
      `);
    } else {
      console.log('   Created profile_images table');
    }

    console.log('\n✅ Setup instructions complete!');
    console.log('\nPlease complete the following in your Supabase dashboard:');
    console.log('1. Go to Storage → Create bucket "profile-images" (set to Public)');
    console.log('2. Go to SQL Editor and run the SQL above to create the table');
    
  } catch (error) {
    console.error('Error during setup:', error);
  }
}

setupSupabase();

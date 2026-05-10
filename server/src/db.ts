import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase URL or ANON key in environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const connectDB = async (): Promise<void> => {
  try {
    console.log('Connecting to Supabase:', supabaseUrl);
    
    // Test connection by fetching users table
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (error) {
      throw error;
    }
    
    console.log('✓ Supabase connected successfully');
  } catch (error) {
    console.error('✗ Supabase connection failed:', error);
    process.exit(1);
  }
};

export default connectDB;

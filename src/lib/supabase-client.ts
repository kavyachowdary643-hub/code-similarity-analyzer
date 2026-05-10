import { createClient } from '@supabase/supabase-js';

// Direct connection to Supabase from frontend
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase URL or Publishable Key');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

// Auth functions using Supabase Auth
export const authSupabase = {
  async register(username: string, email: string, password: string, retries = 0) {
    try {
      // Create auth user with username in user_metadata
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
          },
        },
      });

      if (signUpError) {
        // Handle rate limiting with retry
        if (signUpError.message?.includes('rate limit') && retries < 3) {
          const delay = Math.pow(2, retries) * 1000; // Exponential backoff: 1s, 2s, 4s
          console.log(`Rate limited. Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          return this.register(username, email, password, retries + 1);
        }
        throw signUpError;
      }
      
      if (!authData.user) throw new Error('User not created');

      // Create user profile in public.users table
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          username,
          email,
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        throw profileError;
      }

      return { user: authData.user, error: null };
    } catch (error) {
      console.error('Registration error:', error);
      return { user: null, error: error instanceof Error ? error.message : 'Registration failed' };
    }
  },

  async login(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      return { user: data.user, error: null };
    } catch (error) {
      console.error('Login error:', error);
      return { user: null, error: error instanceof Error ? error.message : 'Login failed' };
    }
  },

  async logout() {
    await supabase.auth.signOut();
  },

  async getCurrentUser() {
    const { data } = await supabase.auth.getSession();
    return data.session?.user || null;
  },

  async onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  },
};

// Analysis functions
export const analysisSupabase = {
  async getUserProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Get user profile error:', error);
        return { data: null, error: null }; // Treat as user doesn't exist
      }
      return { data, error: null };
    } catch (error) {
      console.error('Get user profile error:', error);
      return { data: null, error: null };
    }
  },

  async createUserProfile(userId: string, email: string, username: string) {
    try {
      // Use upsert to avoid conflicts if profile already exists
      const { data, error } = await supabase
        .from('users')
        .upsert({
          id: userId,
          email,
          username,
        }, { onConflict: 'id' })
        .select();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Create user profile error:', error);
      return { data: null, error: error instanceof Error ? error.message : 'Failed to create profile' };
    }
  },

  async save(userId: string, code1: string, code2: string, similarity: number, details: any) {
    try {
      const { data, error } = await supabase
        .from('analyses')
        .insert({
          user_id: userId,
          code1,
          code2,
          similarity,
          details,
        })
        .select();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Save analysis error:', error);
      return { data: null, error: error instanceof Error ? error.message : 'Failed to save' };
    }
  },

  async getHistory(userId: string) {
    try {
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data: data || [], error: null };
    } catch (error) {
      console.error('Get history error:', error);
      return { data: [], error: error instanceof Error ? error.message : 'Failed to fetch history' };
    }
  },

  async getById(id: string) {
    try {
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Get analysis error:', error);
      return { data: null, error: error instanceof Error ? error.message : 'Failed to fetch' };
    }
  },

  async delete(id: string) {
    try {
      const { error } = await supabase
        .from('analyses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return { success: true, error: null };
    } catch (error) {
      console.error('Delete analysis error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Failed to delete' };
    }
  },
};

export default supabase;

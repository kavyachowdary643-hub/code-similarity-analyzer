import bcryptjs from 'bcryptjs';
import { supabase } from '../db.js';

export interface IUser {
  id: string;
  username: string;
  email: string;
  password: string;
  created_at: string;
  updated_at: string;
}

// User model with Supabase
export class User {
  static async create(data: { username: string; email: string; password: string }) {
    const { username, email, password } = data;

    // Hash password
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);

    const { data: user, error } = await supabase
      .from('users')
      .insert({
        username,
        email,
        password: hashedPassword,
      })
      .select()
      .single();

    if (error) throw error;
    return user as IUser;
  }

  static async findOne(filter: { email?: string; username?: string }) {
    let query = supabase.from('users').select('*');

    if (filter.email) {
      query = query.eq('email', filter.email);
    } else if (filter.username) {
      query = query.eq('username', filter.username);
    }

    const { data, error } = await query.single();
    if (error) return null;
    return data as IUser;
  }

  static async findById(id: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) return null;
    return data as IUser;
  }

  static async comparePassword(hashedPassword: string, candidatePassword: string): Promise<boolean> {
    return bcryptjs.compare(candidatePassword, hashedPassword);
  }
}

export default User;

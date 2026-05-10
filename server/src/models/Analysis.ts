import { supabase } from '../db.js';

export interface IAnalysis {
  id: string;
  user_id: string;
  code1: string;
  code2: string;
  similarity: number;
  details: {
    tokenSimilarity: number;
    structureSimilarity: number;
    logicMatch: boolean;
  };
  created_at: string;
  updated_at: string;
}

// Analysis model with Supabase
export class Analysis {
  static async create(data: {
    userId: string;
    code1: string;
    code2: string;
    similarity: number;
    details: {
      tokenSimilarity: number;
      structureSimilarity: number;
      logicMatch: boolean;
    };
  }) {
    const { userId, code1, code2, similarity, details } = data;

    const { data: analysis, error } = await supabase
      .from('analyses')
      .insert({
        user_id: userId,
        code1,
        code2,
        similarity,
        details,
      })
      .select()
      .single();

    if (error) throw error;
    return analysis as IAnalysis;
  }

  static async findById(id: string) {
    const { data, error } = await supabase
      .from('analyses')
      .select('*')
      .eq('id', id)
      .single();

    if (error) return null;
    return data as IAnalysis;
  }

  static async findByUserId(userId: string, limit = 50, offset = 0) {
    const { data, error } = await supabase
      .from('analyses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return data as IAnalysis[];
  }

  static async deleteById(id: string) {
    const { error } = await supabase
      .from('analyses')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  static async updateById(id: string, updates: Partial<IAnalysis>) {
    const { data, error } = await supabase
      .from('analyses')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as IAnalysis;
  }
}

export default Analysis;

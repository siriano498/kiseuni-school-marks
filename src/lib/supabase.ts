import { createClient } from '@supabase/supabase-js';

type Role = 'admin' | 'teacher';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; full_name: string; role: Role; is_active: boolean };
        Insert: { id: string; full_name: string; role?: Role; is_active?: boolean };
        Update: { full_name?: string; role?: Role; is_active?: boolean };
        Relationships: [];
      };
      students: {
        Row: { id: string; full_name: string; admission_no: string; class_name: string };
        Insert: { id?: string; full_name: string; admission_no: string; class_name: string };
        Update: { full_name?: string; admission_no?: string; class_name?: string };
        Relationships: [];
      };
      subjects: {
        Row: { id: string; name: string };
        Insert: { id?: string; name: string };
        Update: { name?: string };
        Relationships: [];
      };
      marks: {
        Row: { id: string; student_id: string; subject_id: string; academic_year: number; term: number; score: number | null };
        Insert: { id?: string; student_id: string; subject_id: string; academic_year: number; term: number; score: number | null };
        Update: { score?: number | null };
        Relationships: [];
      };
      mark_approvals: {
        Row: { id: string; class_name: string; academic_year: number; term: number; approved_by: string; approved_at: string };
        Insert: { id?: string; class_name: string; academic_year: number; term: number; approved_by: string };
        Update: { approved_by?: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl!, supabaseAnonKey!)
  : null;

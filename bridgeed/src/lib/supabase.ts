import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

export type Database = {
  public: {
    Tables: {
      schools: {
        Row: {
          id: string;
          name: string;
          slug: string;
          type: 'public' | 'model_c' | 'private';
          quintile: number | null;
          emis_number: string | null;
          dbe_number: string | null;
          region: string;
          province: string;
          address: string | null;
          phone: string | null;
          email: string | null;
          is_giver: boolean;
          is_receiver: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['schools']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['schools']['Insert']>;
      };
      users: {
        Row: {
          id: string;
          email: string;
          first_name: string;
          last_name: string;
          role: 'admin' | 'teacher' | 'student' | 'parent';
          school_id: string;
          phone: string | null;
          sace_number: string | null;
          verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
      };
      resources: {
        Row: {
          id: string;
          school_id: string;
          creator_id: string | null;
          title: string;
          description: string | null;
          subject: string;
          grade: number;
          type: 'lesson_plan' | 'worksheet' | 'past_paper' | 'lab_guide' | 'other';
          language: string;
          content: string;
          file_url: string | null;
          is_shared: boolean;
          rating: number;
          rating_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['resources']['Row'], 'id' | 'created_at' | 'updated_at' | 'rating' | 'rating_count'>;
        Update: Partial<Database['public']['Tables']['resources']['Insert']>;
      };
      tutoring_sessions: {
        Row: {
          id: string;
          tutor_id: string | null;
          learner_id: string | null;
          school_id: string | null;
          subject: string;
          scheduled_at: string;
          duration_minutes: number;
          status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
          meeting_link: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['tutoring_sessions']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['tutoring_sessions']['Insert']>;
      };
      session_logs: {
        Row: {
          id: string;
          session_id: string | null;
          tutor_id: string | null;
          learner_id: string | null;
          date: string;
          hours: number;
          verified: boolean;
          verified_by: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['session_logs']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['session_logs']['Insert']>;
      };
    };
  };
};

export type School = Database['public']['Tables']['schools']['Row'];
export type User = Database['public']['Tables']['users']['Row'];
export type Resource = Database['public']['Tables']['resources']['Row'];
export type TutoringSession = Database['public']['Tables']['tutoring_sessions']['Row'];
export type SessionLog = Database['public']['Tables']['session_logs']['Row'];
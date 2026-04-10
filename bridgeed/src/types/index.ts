export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export type SchoolType = 'public' | 'model_c' | 'private';

export type SchoolQuintile = 1 | 2 | 3 | 4 | 5;

export interface School {
  id: string;
  name: string;
  slug: string;
  type: SchoolType;
  quintile?: SchoolQuintile;
  emis_number?: string;
  dbe_number?: string;
  region: string;
  province: string;
  address?: string;
  phone?: string;
  email?: string;
  is_giver: boolean;
  is_receiver: boolean;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  school_id: string;
  phone?: string;
  sace_number?: string;
  created_at: string;
}

export interface Resource {
  id: string;
  school_id: string;
  title: string;
  description?: string;
  subject: string;
  grade: number;
  type: 'lesson_plan' | 'worksheet' | 'past_paper' | 'lab_guide' | 'other';
  language: string;
  content: string;
  is_shared: boolean;
  created_at: string;
  rating?: number;
}

export interface TutoringSession {
  id: string;
  tutor_id: string;
  learner_id: string;
  subject: string;
  scheduled_at: string;
  duration_minutes: number;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  meeting_link?: string;
  created_at: string;
}

export interface SessionLog {
  id: string;
  session_id: string;
  tutor_id: string;
  learner_id: string;
  date: string;
  hours: number;
  verified: boolean;
  created_at: string;
}
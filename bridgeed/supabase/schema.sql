-- Kganya-Edu-Bridge Database Schema
-- For Supabase PostgreSQL

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Schools table - both givers and receivers
CREATE TABLE public.schools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('public', 'model_c', 'private')),
  quintile INTEGER CHECK (quintile BETWEEN 1 AND 5),
  emis_number TEXT,
  dbe_number TEXT,
  region TEXT NOT NULL,
  province TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  email TEXT,
  is_giver BOOLEAN DEFAULT true,
  is_receiver BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users table
CREATE TABLE public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student', 'parent')),
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  phone TEXT,
  sace_number TEXT,
  password_hash TEXT,
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Resources table
CREATE TABLE public.resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  creator_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  subject TEXT NOT NULL,
  grade INTEGER NOT NULL CHECK (grade BETWEEN 1 AND 12),
  type TEXT NOT NULL CHECK (type IN ('lesson_plan', 'worksheet', 'past_paper', 'lab_guide', 'other')),
  language TEXT DEFAULT 'en',
  content TEXT NOT NULL,
  file_url TEXT,
  is_shared BOOLEAN DEFAULT false,
  rating DECIMAL(3,2) DEFAULT 0,
  rating_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Resource ratings
CREATE TABLE public.resource_ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resource_id UUID REFERENCES public.resources(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(resource_id, user_id)
);

-- Tutoring sessions
CREATE TABLE public.tutoring_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tutor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  learner_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  school_id UUID REFERENCES public.schools(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER DEFAULT 60,
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  meeting_link TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Session logs for community service hours
CREATE TABLE public.session_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES public.tutoring_sessions(id) ON DELETE CASCADE,
  tutor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  learner_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  date DATE NOT NULL,
  hours DECIMAL(4,2) NOT NULL,
  verified BOOLEAN DEFAULT false,
  verified_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- School sharing relationships
CREATE TABLE public.school_shares (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  giver_school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  receiver_school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(giver_school_id, receiver_school_id)
);

-- Activity logs
CREATE TABLE public.activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_users_school ON public.users(school_id);
CREATE INDEX idx_users_role ON public.users(role);
CREATE INDEX idx_resources_school ON public.resources(school_id);
CREATE INDEX idx_resources_subject ON public.resources(subject);
CREATE INDEX idx_resources_grade ON public.resources(grade);
CREATE INDEX idx_resources_shared ON public.resources(is_shared) WHERE is_shared = true;
CREATE INDEX idx_sessions_tutor ON public.tutoring_sessions(tutor_id);
CREATE INDEX idx_sessions_learner ON public.tutoring_sessions(learner_id);
CREATE INDEX idx_sessions_school ON public.tutoring_sessions(school_id);
CREATE INDEX idx_sessions_scheduled ON public.tutoring_sessions(scheduled_at);
CREATE INDEX idx_session_logs_tutor ON public.session_logs(tutor_id);
CREATE INDEX idx_activity_logs_user ON public.activity_logs(user_id);
CREATE INDEX idx_activity_logs_created ON public.activity_logs(created_at);

-- Row Level Security (RLS)
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutoring_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Schools policies
CREATE POLICY "Anyone can view schools" ON public.schools FOR SELECT USING (true);
CREATE POLICY "School admins can update their school" ON public.schools FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND school_id = schools.id AND role = 'admin')
);
CREATE POLICY "Anyone can insert schools" ON public.schools FOR INSERT WITH CHECK (true);

-- Users policies
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (id = auth.uid());
CREATE POLICY "School admins can view school users" ON public.users FOR SELECT USING (
  school_id = (SELECT school_id FROM public.users WHERE id = auth.uid())
);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (id = auth.uid());

-- Resources policies
CREATE POLICY "Anyone can view shared resources" ON public.resources FOR SELECT USING (is_shared = true);
CREATE POLICY "School users can view school resources" ON public.resources FOR SELECT USING (
  school_id = (SELECT school_id FROM public.users WHERE id = auth.uid())
);
CREATE POLICY "School users can insert resources" ON public.resources FOR INSERT WITH CHECK (
  school_id = (SELECT school_id FROM public.users WHERE id = auth.uid())
);
CREATE POLICY "Resource creators can update" ON public.resources FOR UPDATE USING (
  creator_id = auth.uid()
);

-- Tutoring sessions policies
CREATE POLICY "View own sessions" ON public.tutoring_sessions FOR SELECT USING (
  tutor_id = auth.uid() OR learner_id = auth.uid() OR 
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND school_id = tutoring_sessions.school_id AND role = 'admin')
);
CREATE POLICY "School admins can manage sessions" ON public.tutoring_sessions FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND school_id = tutoring_sessions.school_id AND role = 'admin')
);

-- Session logs policies
CREATE POLICY "View own logs" ON public.session_logs FOR SELECT USING (
  tutor_id = auth.uid() OR verified_by = auth.uid()
);
CREATE POLICY "Admins can verify logs" ON public.session_logs FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER schools_updated_at BEFORE UPDATE ON public.schools
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER resources_updated_at BEFORE UPDATE ON public.resources
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER sessions_updated_at BEFORE UPDATE ON public.tutoring_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Function to calculate average resource rating
CREATE OR REPLACE FUNCTION update_resource_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.resources
  SET 
    rating = (SELECT AVG(rating)::DECIMAL(3,2) FROM public.resource_ratings WHERE resource_id = NEW.resource_id),
    rating_count = (SELECT COUNT(*) FROM public.resource_ratings WHERE resource_id = NEW.resource_id)
  WHERE id = NEW.resource_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER resource_rating_update AFTER INSERT OR UPDATE ON public.resource_ratings
  FOR EACH ROW EXECUTE FUNCTION update_resource_rating();

-- POPIA: Data retention function (run monthly)
CREATE OR REPLACE FUNCTION cleanup_old_activity()
RETURNS void AS $$
BEGIN
  DELETE FROM public.activity_logs WHERE created_at < NOW() - INTERVAL '2 years';
END;
$$ LANGUAGE plpgsql;

-- Create updated_at columns if not exist (for existing tables)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'updated_at') THEN
    ALTER TABLE public.schools ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
  END IF;
END
$$;
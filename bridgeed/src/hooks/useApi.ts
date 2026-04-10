import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { db, queueForSync } from '../lib/offlineDB';
import { useAppStore } from '../stores/appStore';
import type { School, Resource, TutoringSession } from '../lib/supabase';

const isOffline = () => typeof navigator !== 'undefined' && !navigator.onLine;

export function useSchools() {
  return useQuery({
    queryKey: ['schools'],
    queryFn: async () => {
      if (isOffline()) {
        return db.schools.toArray();
      }
      const { data, error } = await supabase
        .from('schools')
        .select('*')
        .order('name');
      if (error) throw error;
      return data as School[];
    }
  });
}

export function useSchool(id: string) {
  return useQuery({
    queryKey: ['school', id],
    queryFn: async () => {
      if (isOffline()) {
        return db.schools.get(id);
      }
      const { data, error } = await supabase
        .from('schools')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as School;
    },
    enabled: !!id
  });
}

export function useResources(filters?: { subject?: string; grade?: number; type?: string }) {
  return useQuery({
    queryKey: ['resources', filters],
    queryFn: async () => {
      let query = supabase
        .from('resources')
        .select('*, school:schools(name, slug)')
        .eq('is_shared', true)
        .order('created_at', { ascending: false });
      
      if (filters?.subject) query = query.eq('subject', filters.subject);
      if (filters?.grade) query = query.eq('grade', filters.grade);
      if (filters?.type) query = query.eq('type', filters.type);
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    }
  });
}

export function useCreateResource() {
  const queryClient = useQueryClient();
  const schoolId = useAppStore((s) => s.school?.id);
  
  return useMutation({
    mutationFn: async (resource: Omit<Resource, 'id' | 'created_at' | 'updated_at' | 'rating' | 'rating_count'>) => {
      if (isOffline()) {
        const now = new Date().toISOString();
        const offlineResource = { 
          ...resource, 
          id: crypto.randomUUID(), 
          created_at: now,
          updated_at: now,
          rating: 0, 
          rating_count: 0 
        };
        await db.resources.add(offlineResource as any);
        await queueForSync('resources', 'create', offlineResource);
        return offlineResource;
      }
      
      const { data, error } = await supabase
        .from('resources')
        .insert({ ...resource, school_id: schoolId })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    }
  });
}

export function useSessions() {
  const userId = useAppStore((s) => s.user?.id);
  
  return useQuery({
    queryKey: ['sessions', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tutoring_sessions')
        .select('*, tutor:users!tutor_id(first_name, last_name), learner:users!learner_id(first_name, last_name)')
        .or(`tutor_id.eq.${userId},learner_id.eq.${userId}`)
        .order('scheduled_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!userId
  });
}

export function useCreateSession() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (session: Partial<TutoringSession>) => {
      const { data, error } = await supabase
        .from('tutoring_sessions')
        .insert(session)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    }
  });
}

export function useVerifySessionLog() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ logId, verified }: { logId: string; verified: boolean }) => {
      const { data, error } = await supabase
        .from('session_logs')
        .update({ verified })
        .eq('id', logId)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['session-logs'] });
    }
  });
}

export function useSubjects() {
  return useQuery({
    queryKey: ['subjects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('resources')
        .select('subject')
        .eq('is_shared', true);
      if (error) throw error;
      return [...new Set(data.map(r => r.subject))].sort();
    }
  });
}

export function useCreateSchool() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (school: Partial<School>) => {
      if (isOffline()) {
        const now = new Date().toISOString();
        const offlineSchool = { 
          ...school, 
          id: crypto.randomUUID(),
          created_at: now,
          updated_at: now
        };
        await db.schools.add(offlineSchool as any);
        await queueForSync('schools', 'create', offlineSchool);
        return offlineSchool;
      }
      
      const { data, error } = await supabase
        .from('schools')
        .insert(school)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools'] });
    }
  });
}
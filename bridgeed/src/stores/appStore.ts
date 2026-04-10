import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserData {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'teacher' | 'student' | 'parent';
  school_id: string;
  phone?: string;
  sace_number?: string;
  created_at: string;
}

interface SchoolData {
  id: string;
  name: string;
  slug: string;
  type: 'public' | 'model_c' | 'private';
  quintile?: number;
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

interface AppState {
  user: UserData | null;
  school: SchoolData | null;
  isAuthenticated: boolean;
  isOffline: boolean;
  
  setUser: (user: UserData | null) => void;
  setSchool: (school: SchoolData | null) => void;
  setOffline: (offline: boolean) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      school: null,
      isAuthenticated: false,
      isOffline: false,
      
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setSchool: (school) => set({ school }),
      setOffline: (isOffline) => set({ isOffline }),
      logout: () => set({ user: null, school: null, isAuthenticated: false })
    }),
    {
      name: 'bridgeed-storage'
    }
  )
);
import { create } from 'zustand';

export interface User {
  username: string;
  role: 'admin' | 'viewer';
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,

  login: async (username, password) => {
    // Artificial latency for a premium desktop app loading feel
    await new Promise((resolve) => setTimeout(resolve, 800));

    const sanitizedUser = username.trim().toLowerCase();
    
    // Mock authentication
    if (sanitizedUser === 'admin' && password === 'password') {
      const user: User = { username: 'admin', role: 'admin' };
      localStorage.setItem('adonis_session', JSON.stringify(user));
      set({ user, isAuthenticated: true });
      return true;
    } else if (sanitizedUser === 'viewer' && password === 'password') {
      const user: User = { username: 'viewer', role: 'viewer' };
      localStorage.setItem('adonis_session', JSON.stringify(user));
      set({ user, isAuthenticated: true });
      return true;
    }

    return false;
  },

  logout: () => {
    localStorage.removeItem('adonis_session');
    set({ user: null, isAuthenticated: false });
  },

  checkAuth: () => {
    const savedSession = localStorage.getItem('adonis_session');
    if (savedSession) {
      try {
        const user = JSON.parse(savedSession) as User;
        set({ user, isAuthenticated: true });
      } catch {
        localStorage.removeItem('adonis_session');
        set({ user: null, isAuthenticated: false });
      }
    }
  },
}));

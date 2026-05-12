import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,

      login: async (email, password) => {
        set({ loading: true });
        try {
          const { data } = await api.post('/auth/login', { email, password });
          set({ user: data, token: data.token, loading: false });
          return data;
        } catch (err) {
          set({ loading: false });
          throw err;
        }
      },

      register: async (name, email, password) => {
        set({ loading: true });
        try {
          const { data } = await api.post('/auth/register', { name, email, password });
          set({ user: data, token: data.token, loading: false });
          return data;
        } catch (err) {
          set({ loading: false });
          throw err;
        }
      },

      logout: () => set({ user: null, token: null }),

      updateUser: (userData) => set({ user: { ...get().user, ...userData } }),
    }),
    { name: 'auth-storage', partialize: (s) => ({ user: s.user, token: s.token }) }
  )
);

export default useAuthStore;

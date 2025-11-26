import { create } from "zustand";
import { api } from "@/lib/api";
import { storage, getErrorMessage } from "@/lib/utils";
import type { User, AuthResponse } from "@/lib/types";
import toast from "react-hot-toast";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  updateProfile: (data: any) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    try {
      set({ isLoading: true });
      const response = await api.auth.login({ email, password });
      
      // Backend returns: { success: true, data: { user, accessToken, refreshToken } }
      const { user, accessToken, refreshToken } = response.data.data;
      const tokens = { accessToken, refreshToken };
      
      // Save tokens and user to localStorage
      storage.set("auth_tokens", tokens);
      storage.set("auth_user", user);
      
      set({ user, isAuthenticated: true, isLoading: false });
      toast.success("Đăng nhập thành công!");
    } catch (error) {
      set({ isLoading: false });
      const message = getErrorMessage(error);
      toast.error(message);
      throw error;
    }
  },

  register: async (data: any) => {
    try {
      set({ isLoading: true });
      const response = await api.auth.register(data);
      
      // Backend returns: { success: true, data: { user, accessToken, refreshToken } }
      const { user, accessToken, refreshToken } = response.data.data;
      const tokens = { accessToken, refreshToken };
      
      storage.set("auth_tokens", tokens);
      storage.set("auth_user", user);
      
      set({ user, isAuthenticated: true, isLoading: false });
      toast.success("Đăng ký thành công!");
    } catch (error) {
      set({ isLoading: false });
      const message = getErrorMessage(error);
      toast.error(message);
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.auth.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      storage.remove("auth_tokens");
      storage.remove("auth_user");
      set({ user: null, isAuthenticated: false });
      toast.success("Logged out successfully");
    }
  },

  loadUser: async () => {
    try {
      const tokens = storage.get("auth_tokens");
      const cachedUser = storage.get("auth_user");
      
      if (!tokens?.accessToken) {
        set({ isAuthenticated: false, user: null });
        return;
      }

      // Load cached user immediately for better UX
      if (cachedUser) {
        set({ user: cachedUser, isAuthenticated: true });
      }

      // Then fetch fresh data from server
      const response = await api.auth.getProfile();
      // Backend returns: { success: true, data: { user } }
      const user = response.data.data.user || response.data.data;
      
      storage.set("auth_user", user);
      set({ user, isAuthenticated: true });
    } catch (error) {
      console.error("Load user error:", error);
      storage.remove("auth_tokens");
      storage.remove("auth_user");
      set({ user: null, isAuthenticated: false });
    }
  },

  updateProfile: async (data: any) => {
    try {
      set({ isLoading: true });
      const response = await api.auth.updateProfile(data);
      // Backend returns: { success: true, data: { user } }
      const user = response.data.data.user || response.data.data;
      
      storage.set("auth_user", user);
      set({ user, isLoading: false });
      toast.success("Cập nhật profile thành công!");
    } catch (error) {
      set({ isLoading: false });
      const message = getErrorMessage(error);
      toast.error(message);
      throw error;
    }
  },
}));

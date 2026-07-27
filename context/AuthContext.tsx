import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import api from '../api/axiosConfig';

interface User {
  id: number;
  full_name: string;
  email: string;
  address?: string;
  zip_code?: string;
  role: 'resident' | 'responder' | 'admin';
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string; user?: User }>;
  signup: (data: { fullName: string; email: string; address: string; zipCode: string; password: string }) => Promise<{ success: boolean; message: string }>;
  updateProfile: (data: { full_name: string; email: string; address: string; zip_code: string }) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('', { action: 'login', email, password });
      const data = response.data;
      if (data.success) {
        setUser(data.user);
        return { success: true, message: data.message, user: data.user };
      }
      return data;
    } catch {
      return { success: false, message: 'Unable to connect to server.' };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signup = useCallback(async (signupData: { fullName: string; email: string; address: string; zipCode: string; password: string }) => {
    setIsLoading(true);
    try {
      const response = await api.post('', { action: 'signup', ...signupData, role: 'resident' });
      return response.data;
    } catch {
      return { success: false, message: 'Unable to connect to server.' };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (data: { full_name: string; email: string; address: string; zip_code: string }) => {
    setIsLoading(true);
    try {
      const response = await api.post('', { action: 'update_profile', ...data, user_id: user?.id });
      const result = response.data;
      if (result.success && user) {
        setUser({ ...user, full_name: data.full_name, email: data.email, address: data.address, zip_code: data.zip_code });
      }
      return result;
    } catch {
      if (user) {
        setUser({ ...user, full_name: data.full_name, email: data.email, address: data.address, zip_code: data.zip_code });
      }
      return { success: true, message: 'Profile updated locally.' };
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, updateProfile, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthContextType, User, RegisterData } from '../types';
import { api, setTokenExpirationCallback, clearAuthToken, setAuthToken } from '../services/api';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user and token are already stored (from localStorage)
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
      // Initialize the API service with the saved token
      setAuthToken(savedToken);
    }
    setIsLoading(false);

    // Set up token expiration callback
    setTokenExpirationCallback(() => {
      handleTokenExpiration();
    });
  }, []);

  const handleTokenExpiration = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    clearAuthToken();
    // Force redirect to login page
    window.location.href = '/login';
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const result = await api.login(email, password);
      if (result) {
        setUser(result.user);
        setToken(result.user.token);
        localStorage.setItem('user', JSON.stringify(result.user));
        localStorage.setItem('token', result.user.token);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterData): Promise<boolean> => {
    setIsLoading(true);
    try {
      const result = await api.register(userData);
      setUser(result.user);
      setToken(result.user.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      localStorage.setItem('token', result.user.token);
      return true;
    } catch (error) {
      console.error('Registration failed:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    return new Promise((resolve) => {
      setIsLoading(true);
      clearAuthToken();
      setUser(null);
      setToken(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      window.location.href = '/login';
      resolve(true);
    });
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    isLoading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
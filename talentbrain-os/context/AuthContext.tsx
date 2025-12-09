
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { saveUser, getUser, verifyCredentials, updateUser, resetPassword as resetDbPassword } from '../services/storageService';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: UserRole) => Promise<User>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<User>;
  resetPassword: (email: string, password: string) => Promise<void>;
  updateProfile: (name: string, password?: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Lazy initialization: Check localStorage immediately during state creation
  // This ensures there is no delay or "flash" of unauthenticated state on page reload
  const [user, setUser] = useState<User | null>(() => {
    try {
      const storedUser = localStorage.getItem('talentbrain_user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      console.error("Failed to parse user from storage", error);
      return null;
    }
  });

  const login = async (email: string, password: string, role: UserRole): Promise<User> => {
    // Strict Verification: Check against "Database"
    const validatedUser = verifyCredentials(email, password);

    if (!validatedUser) {
        throw new Error("Invalid email or password. Please check your credentials.");
    }
    
    // Check if role matches (Optional strictness, but good for security)
    if (validatedUser.role !== role) {
        console.warn(`Role mismatch: UI says ${role}, DB says ${validatedUser.role}. Proceeding with DB role.`);
    }

    setUser(validatedUser);
    localStorage.setItem('talentbrain_user', JSON.stringify(validatedUser));
    return validatedUser;
  };

  const register = async (name: string, email: string, password: string, role: UserRole): Promise<User> => {
    // Strict Check: User must not exist
    const existing = getUser(email);
    if (existing) {
        throw new Error("An account with this email address already exists.");
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      name: name,
      email: email,
      role: role
    };
    
    // Save to DB with password
    saveUser(newUser, password);
    
    // Log them in immediately
    setUser(newUser);
    localStorage.setItem('talentbrain_user', JSON.stringify(newUser));
    return newUser;
  };

  const resetPassword = async (email: string, password: string): Promise<void> => {
      // Check if user exists first
      const existing = getUser(email);
      if (!existing) {
          throw new Error("No account found with this email address.");
      }

      const success = resetDbPassword(email, password);
      if (!success) {
          throw new Error("Failed to reset password. Please try again.");
      }
  };

  const updateProfile = async (name: string, password?: string) => {
    if (!user) throw new Error("No user logged in");
    
    const updated = updateUser(user.id, { name }, password);
    if (updated) {
        setUser(updated);
        localStorage.setItem('talentbrain_user', JSON.stringify(updated));
    } else {
        throw new Error("Failed to update profile");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('talentbrain_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, resetPassword, updateProfile, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

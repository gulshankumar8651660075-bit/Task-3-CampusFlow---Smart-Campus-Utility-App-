"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { UserProfile, defaultProfile } from "@/utils/mockData";

export interface UserSession {
  email: string;
  role: "student" | "admin";
  profile: UserProfile;
}

interface AuthContextType {
  user: UserSession | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, rollNo: string, branch: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  changePassword: (oldPass: string, newPass: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for active session
    const storedUser = localStorage.getItem("auth_session");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse stored session", e);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, _: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    // Simulate API network lag
    await new Promise((resolve) => setTimeout(resolve, 800));

    let session: UserSession;
    if (email.toLowerCase() === "admin@campus.edu" || email.toLowerCase() === "admin") {
      session = {
        email: "admin@campus.edu",
        role: "admin",
        profile: {
          name: "Prof. R. Sen",
          rollNo: "FACULTY-001",
          branch: "Computer Science Dept",
          semester: 0,
          avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=256",
          email: "admin@campus.edu",
        },
      };
    } else {
      // Create student profile
      session = {
        email: email,
        role: "student",
        profile: {
          ...defaultProfile,
          email: email,
          name: email.includes("@") ? email.split("@")[0].split(".").map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" ") : "Rohan Sharma"
        },
      };
    }

    setUser(session);
    localStorage.setItem("auth_session", JSON.stringify(session));
    setLoading(false);
    return { success: true };
  };

  const signup = async (name: string, email: string, rollNo: string, branch: string, _: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));

    const session: UserSession = {
      email,
      role: email.toLowerCase().includes("admin") ? "admin" : "student",
      profile: {
        name,
        rollNo,
        branch,
        semester: 4,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
        email,
      },
    };

    setUser(session);
    localStorage.setItem("auth_session", JSON.stringify(session));
    setLoading(false);
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("auth_session");
  };

  const updateProfile = (updatedFields: Partial<UserProfile>) => {
    if (!user) return;
    const newSession = {
      ...user,
      profile: {
        ...user.profile,
        ...updatedFields,
      },
    };
    setUser(newSession);
    localStorage.setItem("auth_session", JSON.stringify(newSession));
  };

  const changePassword = async (_: string, __: string): Promise<{ success: boolean; error?: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { success: true };
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

"use client";

import React, { useEffect } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { useRouter } from "next/navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { currentUser } = useInstagramData();
  const router = useRouter();

  useEffect(() => {
    // If not logged in after check, push to login
    if (!currentUser) {
      const timer = setTimeout(() => {
        router.push("/");
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentUser, router]);

  if (!currentUser) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-black">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-pink-500 border-t-transparent" />
          <p className="text-sm font-medium text-slate-400">Loading secure session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-[#f8fafc]">
      {children}
    </div>
  );
}


"use client";

import React, { useState, useEffect, useRef } from "react";
import { Bell, Sun, Moon, Sparkles, CheckSquare } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/navigation";

export default function DashboardHeader() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { notices, tasks } = useAppData();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) return null;

  // Compile notifications: standard notices + pending high/medium priority tasks
  const noticeNotifications = notices.map(n => ({
    id: n.id,
    type: "notice",
    title: n.title,
    time: "New Notice",
    color: "bg-blue-500/10 text-blue-500",
  }));

  const taskNotifications = tasks
    .filter(t => t.status === "pending" && (t.priority === "high" || t.priority === "medium"))
    .map(t => ({
      id: t.id,
      type: "task",
      title: `Task Due: ${t.title}`,
      time: `Due: ${t.dueDate}`,
      color: t.priority === "high" ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500",
    }));

  const allNotifications = [...noticeNotifications, ...taskNotifications].slice(0, 5);

  return (
    <header className="h-20 bg-card border-b border-border flex items-center justify-between px-6 md:px-8 w-full select-none z-20">
      {/* Greetings section */}
      <div>
        <h1 className="text-xl font-heading font-bold flex items-center gap-2">
          <span>Hello, {user.profile.name.split(" ")[0]}</span>
          {user.role === "student" && <Sparkles className="text-yellow-500 w-4 h-4 animate-pulse" />}
        </h1>
        <p className="text-xs text-muted-text hidden sm:block">
          {user.role === "admin" ? "Academic Portal Administration Dashboard" : "Welcome back! Here is your campus overview."}
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-4">
        {/* Dark/Light mode toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl bg-muted-bg hover:bg-border text-muted-text hover:text-foreground cursor-pointer transition-all duration-200"
          aria-label="Toggle Theme"
        >
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Notifications system */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2.5 rounded-xl bg-muted-bg hover:bg-border text-muted-text hover:text-foreground relative cursor-pointer transition-all duration-200"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {allNotifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full ring-2 ring-card animate-bounce" />
            )}
          </button>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-3 w-80 bg-card border border-border rounded-2xl shadow-xl z-50 overflow-hidden"
              >
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-heading font-bold text-sm">Notifications</h3>
                  <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                    {allNotifications.length} alerts
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-border">
                  {allNotifications.length > 0 ? (
                    allNotifications.map((notif) => (
                      <div key={notif.id} className="p-4 hover:bg-muted-bg/30 transition-colors flex gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${notif.color}`}>
                          {notif.type === "notice" ? <Bell size={14} /> : <CheckSquare size={14} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-foreground leading-tight line-clamp-2">{notif.title}</p>
                          <span className="text-[10px] text-muted-text mt-1 block">{notif.time}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-xs text-muted-text">
                      No new alerts. All caught up!
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quick User Avatar */}
        <div className="flex items-center gap-3 border-l border-border pl-4">
          <img
            src={user.profile.avatar}
            alt={user.profile.name}
            className="w-9 h-9 rounded-full object-cover border border-border"
          />
          <div className="hidden lg:block text-left">
            <span className="text-xs font-semibold block leading-none">{user.profile.name.split(" ")[0]}</span>
            <span className="text-[10px] text-muted-text mt-0.5 block">{user.role === "admin" ? "Faculty" : user.profile.rollNo}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

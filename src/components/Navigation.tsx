"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Calendar,
  CheckSquare,
  PieChart,
  Megaphone,
  FileText,
  GraduationCap,
  Timer,
  Wallet,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  roles: ("student" | "admin")[];
}

const navItems: NavItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["student", "admin"] },
  { name: "Timetable", href: "/dashboard/timetable", icon: Calendar, roles: ["student"] },
  { name: "Tasks", href: "/dashboard/tasks", icon: CheckSquare, roles: ["student"] },
  { name: "Attendance", href: "/dashboard/attendance", icon: PieChart, roles: ["student"] },
  { name: "Notice Board", href: "/dashboard/notices", icon: Megaphone, roles: ["student", "admin"] },
  { name: "Notes", href: "/dashboard/notes", icon: FileText, roles: ["student"] },
  { name: "CGPA Calculator", href: "/dashboard/gpa", icon: GraduationCap, roles: ["student"] },
  { name: "Focus Timer", href: "/dashboard/pomodoro", icon: Timer, roles: ["student"] },
  { name: "Expenses", href: "/dashboard/expenses", icon: Wallet, roles: ["student"] },
  { name: "Profile", href: "/dashboard/profile", icon: User, roles: ["student", "admin"] },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!user) return null;

  const filteredItems = navItems.filter((item) => item.roles.includes(user.role));

  return (
    <motion.aside
      animate={{ width: isCollapsed ? "80px" : "260px" }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="hidden md:flex flex-col h-screen sticky top-0 bg-card border-r border-border select-none z-30"
    >
      {/* Brand logo */}
      <div className="flex items-center justify-between p-6 border-b border-border h-20">
        <AnimatePresence mode="wait">
          {!isCollapsed ? (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-3 font-heading font-bold text-xl text-primary"
            >
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-black">
                C
              </div>
              <span>CampusFlow</span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-black mx-auto"
            >
              C
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1 rounded-md bg-muted-bg hover:bg-border text-muted-text hover:text-foreground cursor-pointer transition-colors"
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto space-y-1">
        {filteredItems.map((item) => {
          const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/dashboard");
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-4 px-3 py-3 rounded-xl transition-all relative group cursor-pointer ${
                isActive
                  ? "text-primary font-medium"
                  : "text-muted-text hover:text-foreground hover:bg-muted-bg/50"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-indicator"
                  className="absolute inset-0 bg-primary/10 dark:bg-primary/20 rounded-xl -z-10"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <Icon size={20} className={isActive ? "text-primary" : "text-muted-text group-hover:text-foreground transition-colors"} />
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  {item.name}
                </motion.span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User details and logout */}
      <div className="p-4 border-t border-border bg-muted-bg/10">
        <div className={`flex items-center gap-3 ${isCollapsed ? "justify-center" : ""}`}>
          <img
            src={user.profile.avatar}
            alt={user.profile.name}
            className="w-10 h-10 rounded-full border border-border object-cover"
          />
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate leading-none mb-1">{user.profile.name}</p>
              <p className="text-xs text-muted-text truncate">{user.role === "admin" ? "Faculty" : user.profile.rollNo}</p>
            </div>
          )}
        </div>

        <button
          onClick={logout}
          className={`flex items-center gap-4 px-3 py-3 mt-4 w-full rounded-xl text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </motion.aside>
  );
}

export function MobileNavigation() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  const filteredItems = navItems.filter((item) => item.roles.includes(user.role));
  
  // Show 4 key features on mobile bottom bar, and the rest in a "Menu" drawer
  const bottomBarItems = filteredItems.slice(0, 4);
  const remainingItems = filteredItems.slice(4);

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between px-6 h-16 bg-card border-b border-border fixed top-0 w-full z-40 select-none">
        <div className="flex items-center gap-2 font-heading font-bold text-lg text-primary">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-black text-sm">
            C
          </div>
          <span>CampusFlow</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsOpen(true)}
            className="p-2 rounded-lg bg-muted-bg hover:bg-border text-muted-text hover:text-foreground cursor-pointer"
          >
            <Menu size={20} />
          </button>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden flex items-center justify-around h-16 bg-card border-t border-border fixed bottom-0 w-full z-40 px-2 pb-safe">
        {bottomBarItems.map((item) => {
          const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/dashboard");
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-14 h-12 rounded-lg relative cursor-pointer ${
                isActive ? "text-primary" : "text-muted-text"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="mobile-active-pill"
                  className="absolute inset-x-1 top-0 h-1 bg-primary rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <Icon size={20} className="mb-0.5" />
              <span className="text-[10px] font-medium tracking-tight truncate max-w-full">{item.name}</span>
            </Link>
          );
        })}
        {/* Menu Toggle */}
        <button
          onClick={() => setIsOpen(true)}
          className={`flex flex-col items-center justify-center w-14 h-12 rounded-lg text-muted-text cursor-pointer`}
        >
          <Menu size={20} className="mb-0.5" />
          <span className="text-[10px] font-medium tracking-tight">More</span>
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black z-50 md:hidden"
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-[80%] max-w-sm bg-card z-50 shadow-2xl flex flex-col md:hidden"
            >
              <div className="flex items-center justify-between p-6 border-b border-border h-16">
                <span className="font-heading font-bold text-lg text-foreground">Menu</span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg bg-muted-bg text-muted-text hover:text-foreground cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
                {/* All navigation links inside drawer */}
                {filteredItems.map((item) => {
                  const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/dashboard");
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all relative cursor-pointer ${
                        isActive
                          ? "bg-primary/10 dark:bg-primary/20 text-primary font-medium"
                          : "text-muted-text hover:text-foreground hover:bg-muted-bg/50"
                      }`}
                    >
                      <Icon size={20} className={isActive ? "text-primary" : "text-muted-text"} />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Drawer Footer */}
              <div className="p-6 border-t border-border bg-muted-bg/10">
                <div className="flex items-center gap-3">
                  <img
                    src={user.profile.avatar}
                    alt={user.profile.name}
                    className="w-10 h-10 rounded-full border border-border object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate mb-0.5">{user.profile.name}</p>
                    <p className="text-xs text-muted-text truncate">{user.role === "admin" ? "Faculty" : user.profile.rollNo}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    logout();
                  }}
                  className="flex items-center justify-center gap-3 w-full py-3 mt-6 rounded-xl border border-red-500/20 text-red-500 hover:bg-red-500/5 transition-colors cursor-pointer"
                >
                  <LogOut size={18} />
                  <span className="text-sm font-medium">Logout</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

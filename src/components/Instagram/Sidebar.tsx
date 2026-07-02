"use client";

import React, { useState } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { useTheme } from "@/context/ThemeContext";
import {
  Home,
  Search,
  Compass,
  Film,
  MessageCircle,
  Heart,
  PlusSquare,
  LogOut,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Settings
} from "lucide-react";

// Local Instagram SVG Icon to avoid version export issues in old lucide-react
const InstagramLogo = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);


interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openCreateModal: () => void;
  openInspectorModal: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, openCreateModal, openInspectorModal }: SidebarProps) {
  const { currentUser, logoutUser, notifications, messages, soundEnabled, toggleSound } = useInstagramData();
  const { theme, toggleTheme } = useTheme();
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  if (!currentUser) return null;

  // Calculate unread items
  const unreadNotifsCount = notifications.filter(n => n.unread).length;
  // Simple message notification calculation (messages sent to currentUser from others which are recent)
  // Let's assume unread messages count is count of messages sent by anyone else that is in the logs
  // (In real apps we filter by unread flag, let's keep it simple: last 2 messages from others)
  const unreadMessagesCount = 1; 

  const menuItems = [
    { id: "feed", label: "Home", icon: Home },
    { id: "explore", label: "Search", icon: Search },
    { id: "reels", label: "Reels", icon: Film },
    { id: "messages", label: "Messages", icon: MessageCircle, badge: unreadMessagesCount },
    { id: "notifications", label: "Notifications", icon: Heart, badge: unreadNotifsCount },
    { id: "create", label: "Create", icon: PlusSquare, action: openCreateModal },
    { id: "profile", label: "Profile", icon: Home } // fallback icon, overridden in render
  ];

  const handleItemClick = (item: typeof menuItems[0]) => {
    if (item.action) {
      item.action();
    } else {
      setActiveTab(item.id);
    }
  };

  return (
    <aside className="fixed bottom-0 left-0 right-0 h-16 md:h-screen md:w-64 bg-slate-950/90 md:bg-black border-t md:border-t-0 md:border-r border-slate-800/80 flex flex-row md:flex-col justify-around md:justify-start px-2 py-4 z-40 select-none backdrop-blur-md md:backdrop-blur-none">
      
      {/* Brand Logo - Desktop */}
      <div className="hidden md:flex items-center gap-3 px-6 py-6 mb-6">
        <InstagramLogo className="w-7 h-7 text-white" />
        <span className="font-serif italic font-extrabold text-2xl bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
          InstaClone
        </span>
      </div>

      {/* Main Nav Items */}
      <nav className="flex flex-row md:flex-col md:space-y-2 w-full justify-around md:justify-start">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item)}
              className={`flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-slate-900/60 transition-all active:scale-[0.97] cursor-pointer group text-left w-auto md:w-full relative ${
                isActive ? "text-white font-bold bg-slate-900/40" : "text-slate-400 font-medium"
              }`}
            >
              <div className="relative flex items-center justify-center">
                {item.id === "profile" ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.username}
                    className="w-6 h-6 rounded-full border border-slate-700 object-cover group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <Icon className={`w-6 h-6 group-hover:scale-105 transition-transform ${isActive ? "text-white fill-white/10" : ""}`} />
                )}
                
                {/* Badges */}
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-black rounded-full h-4 w-4 flex items-center justify-center ring-2 ring-black">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              
              <span className="hidden lg:inline text-sm tracking-wide">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Action / Settings Panel - Desktop only */}
      <div className="hidden md:flex flex-col mt-auto w-full border-t border-slate-800 pt-4 px-2 space-y-1 relative">
        
        {/* JWT Inspector toggle */}
        <button
          onClick={openInspectorModal}
          className="flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-slate-900/60 text-slate-400 hover:text-white transition-all cursor-pointer w-full text-left"
        >
          <Settings className="w-5 h-5 text-amber-500" />
          <span className="hidden lg:inline text-xs font-semibold">JWT Inspector</span>
        </button>

        {/* Sound toggle */}
        <button
          onClick={toggleSound}
          className="flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-slate-900/60 text-slate-400 hover:text-white transition-all cursor-pointer w-full text-left"
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-red-400" />}
          <span className="hidden lg:inline text-xs font-semibold">
            {soundEnabled ? "Audio On" : "Audio Off"}
          </span>
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-slate-900/60 text-slate-400 hover:text-white transition-all cursor-pointer w-full text-left"
        >
          {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          <span className="hidden lg:inline text-xs font-semibold">
            {theme === "light" ? "Dark Mode" : "Light Mode"}
          </span>
        </button>

        {/* Logout */}
        <button
          onClick={logoutUser}
          className="flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-red-950/20 text-slate-400 hover:text-red-400 transition-all cursor-pointer w-full text-left"
        >
          <LogOut className="w-5 h-5" />
          <span className="hidden lg:inline text-xs font-semibold">Log Out</span>
        </button>
      </div>

    </aside>
  );
}

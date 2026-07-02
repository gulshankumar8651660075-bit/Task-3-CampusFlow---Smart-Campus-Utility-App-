"use client";

import React, { useState, useEffect } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Instagram/Sidebar";
import FeedTab from "@/components/Instagram/FeedTab";
import ExploreTab from "@/components/Instagram/ExploreTab";
import ReelsTab from "@/components/Instagram/ReelsTab";
import MessagesTab from "@/components/Instagram/MessagesTab";
import NotificationsTab from "@/components/Instagram/NotificationsTab";
import ProfileTab from "@/components/Instagram/ProfileTab";
import StoryPlayer from "@/components/Instagram/StoryPlayer";
import CreatePostModal from "@/components/Instagram/CreatePostModal";
import JwtInspectorModal from "@/components/Instagram/JwtInspectorModal";

export default function DashboardPage() {
  const { currentUser } = useInstagramData();
  const router = useRouter();

  // Tab State
  const [activeTab, setActiveTab] = useState<string>("feed");
  // Sub-navigation: view someone else's profile
  const [activeProfileUser, setActiveProfileUser] = useState<string | null>(null);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  useEffect(() => {
    // Redirect to login page if no active session
    if (!currentUser) {
      router.push("/");
    }
  }, [currentUser, router]);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-slate-500 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold text-slate-400">Securing Session...</span>
        </div>
      </div>
    );
  }

  // Handle navigating to user profiles from feed or explore search
  const handleViewUserProfile = (username: string) => {
    setActiveProfileUser(username);
    setActiveTab("profile");
  };

  // Handle clicking on own profile
  const handleSetActiveTab = (tab: string) => {
    if (tab === "profile") {
      setActiveProfileUser(currentUser.username);
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-black text-[#f8fafc] flex flex-col md:flex-row relative">
      
      {/* 1. Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={handleSetActiveTab} 
        openCreateModal={() => setIsCreateOpen(true)} 
        openInspectorModal={() => setIsInspectorOpen(true)} 
      />

      {/* 2. Main Scrollable Container */}
      <main className="flex-1 md:pl-64 min-h-screen overflow-x-hidden">
        <div className="w-full">
          {activeTab === "feed" && <FeedTab />}
          {activeTab === "explore" && <ExploreTab onSelectUser={handleViewUserProfile} />}
          {activeTab === "reels" && <ReelsTab />}
          {activeTab === "messages" && <MessagesTab />}
          {activeTab === "notifications" && <NotificationsTab />}
          {activeTab === "profile" && (
            <ProfileTab 
              profileUsername={activeProfileUser} 
              onBackToFeed={() => setActiveTab("feed")} 
            />
          )}
        </div>
      </main>

      {/* 3. Global Fullscreen Story Player Overlay */}
      <StoryPlayer />

      {/* 4. Global Create Post Modal */}
      <CreatePostModal 
        isOpen={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)} 
      />

      {/* 5. Developer JWT & Database Inspector Modal */}
      <JwtInspectorModal 
        isOpen={isInspectorOpen} 
        onClose={() => setIsInspectorOpen(false)} 
      />

    </div>
  );
}

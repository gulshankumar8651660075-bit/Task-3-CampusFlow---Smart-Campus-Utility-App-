"use client";

import React, { useState } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { Grid, Bookmark, Edit, Globe, Activity, Heart, MessageCircle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { motion, AnimatePresence } from "framer-motion";

interface ProfileTabProps {
  profileUsername: string | null;
  onBackToFeed?: () => void;
}

const ANALYTICS_DATA = [
  { month: "Jan", followers: 412, engagement: 4.8 },
  { month: "Feb", followers: 435, engagement: 5.1 },
  { month: "Mar", followers: 472, engagement: 5.5 },
  { month: "Apr", followers: 498, engagement: 5.3 },
  { month: "May", followers: 512, engagement: 5.8 }
];

export default function ProfileTab({ profileUsername }: ProfileTabProps) {
  const {
    currentUser,
    users,
    posts,
    bookmarks,
    updateUserProfile,
    toggleFollow
  } = useInstagramData();

  const [activeTab, setActiveTab] = useState<"posts" | "saved" | "analytics">("posts");
  const [isEditing, setIsEditing] = useState(false);

  // Form states for editing
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [editWebsite, setEditWebsite] = useState("");

  if (!currentUser) return null;

  // Set target user profile
  const targetUsername = profileUsername || currentUser.username;
  const isOwnProfile = targetUsername === currentUser.username;

  const targetUserObj = users.find((u) => u.username === targetUsername) || currentUser;

  // Filter posts for this user
  const userPosts = posts.filter((p) => p.username === targetUsername);

  // Filter saved posts
  const savedPosts = posts.filter((p) => bookmarks.includes(p.id));

  const handleEditClick = () => {
    setEditName(targetUserObj.name);
    setEditBio(targetUserObj.bio);
    setEditAvatar(targetUserObj.avatar);
    setEditWebsite(targetUserObj.website || "");
    setIsEditing(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: editName,
      bio: editBio,
      avatar: editAvatar,
      website: editWebsite
    });
    setIsEditing(false);
  };

  const isFollowing = currentUser.following.includes(targetUsername);

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 pb-20 select-none">
      
      {/* Profile Header Details */}
      <div className="flex flex-col md:flex-row gap-6 md:gap-16 items-center md:items-start border-b border-slate-900 pb-10">
        
        {/* Avatar Image */}
        <div className="relative group">
          <img
            src={targetUserObj.avatar}
            alt={targetUserObj.username}
            className="w-28 h-28 md:w-36 md:h-36 rounded-full object-cover border-2 border-slate-800 p-0.5 bg-black"
          />
        </div>

        {/* Info panel */}
        <div className="flex-1 space-y-4 text-center md:text-left font-sans">
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <h2 className="text-xl font-bold text-white tracking-wide">{targetUserObj.username}</h2>
            
            {isOwnProfile ? (
              <button
                onClick={handleEditClick}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white cursor-pointer hover:bg-slate-900/80 transition-colors"
              >
                <Edit size={12} />
                <span>Edit Profile</span>
              </button>
            ) : (
              <button
                onClick={() => toggleFollow(targetUsername)}
                className={`px-6 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isFollowing
                    ? "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                    : "bg-gradient-to-r from-pink-600 to-purple-600 text-white hover:opacity-90 shadow-md shadow-pink-600/10"
                }`}
              >
                {isFollowing ? "Unfollow" : "Follow"}
              </button>
            )}
          </div>

          {/* Stats count row */}
          <div className="flex justify-center md:justify-start gap-8 py-1.5 text-sm">
            <div>
              <span className="font-bold text-white mr-1">{userPosts.length}</span>
              <span className="text-slate-400 text-xs">posts</span>
            </div>
            <div>
              <span className="font-bold text-white mr-1">{targetUserObj.followers.length}</span>
              <span className="text-slate-400 text-xs">followers</span>
            </div>
            <div>
              <span className="font-bold text-white mr-1">{targetUserObj.following.length}</span>
              <span className="text-slate-400 text-xs">following</span>
            </div>
          </div>

          {/* Bio details */}
          <div className="text-xs space-y-1">
            <h4 className="font-bold text-white">{targetUserObj.name}</h4>
            <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{targetUserObj.bio}</p>
            {targetUserObj.website && (
              <a
                href={`https://${targetUserObj.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-pink-400 hover:underline pt-1 font-semibold"
              >
                <Globe size={10} />
                <span>{targetUserObj.website}</span>
              </a>
            )}
          </div>

        </div>

      </div>

      {/* Grid Tabs Selector */}
      <div className="flex justify-center border-b border-slate-900/60 mb-6 text-sm">
        <button
          onClick={() => setActiveTab("posts")}
          className={`flex items-center gap-2 py-4 px-6 border-b-2 transition-all cursor-pointer ${
            activeTab === "posts"
              ? "border-pink-500 text-pink-400 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-300"
          }`}
        >
          <Grid size={14} />
          <span className="text-xs tracking-wider uppercase">Posts</span>
        </button>

        {isOwnProfile && (
          <button
            onClick={() => setActiveTab("saved")}
            className={`flex items-center gap-2 py-4 px-6 border-b-2 transition-all cursor-pointer ${
              activeTab === "saved"
                ? "border-pink-500 text-pink-400 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-300"
            }`}
          >
            <Bookmark size={14} />
            <span className="text-xs tracking-wider uppercase">Saved</span>
          </button>
        )}

        {isOwnProfile && (
          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-2 py-4 px-6 border-b-2 transition-all cursor-pointer ${
              activeTab === "analytics"
                ? "border-pink-500 text-pink-400 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-300"
            }`}
          >
            <Activity size={14} />
            <span className="text-xs tracking-wider uppercase">Analytics</span>
          </button>
        )}
      </div>

      {/* Dynamic Tabs Panels Content */}
      <div className="min-h-[200px]">
        {activeTab === "posts" && (
          userPosts.length > 0 ? (
            <div className="grid grid-cols-3 gap-1 md:gap-2">
              {userPosts.map((post) => (
                <div
                  key={post.id}
                  className="aspect-square bg-slate-950 overflow-hidden border border-slate-900 rounded-lg group relative cursor-pointer"
                >
                  <img
                    src={post.imageUrl}
                    alt="Grid thumbnail"
                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${post.filter}`}
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 text-white z-10">
                    <div className="flex items-center gap-1">
                      <Heart size={14} className="fill-white" />
                      <span className="text-xs font-bold">{post.likes.length}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle size={14} className="fill-white" />
                      <span className="text-xs font-bold">{post.comments.length}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-500 py-12 gap-2">
              <Grid size={32} className="stroke-[1.5] text-slate-600" />
              <p className="text-xs font-semibold">No posts uploaded yet</p>
            </div>
          )
        )}

        {activeTab === "saved" && isOwnProfile && (
          savedPosts.length > 0 ? (
            <div className="grid grid-cols-3 gap-1 md:gap-2">
              {savedPosts.map((post) => (
                <div
                  key={post.id}
                  className="aspect-square bg-slate-950 overflow-hidden border border-slate-900 rounded-lg group relative cursor-pointer"
                >
                  <img
                    src={post.imageUrl}
                    alt="Saved thumbnail"
                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${post.filter}`}
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 text-white z-10">
                    <div className="flex items-center gap-1">
                      <Heart size={14} className="fill-white" />
                      <span className="text-xs font-bold">{post.likes.length}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle size={14} className="fill-white" />
                      <span className="text-xs font-bold">{post.comments.length}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-500 py-12 gap-2">
              <Bookmark size={32} className="stroke-[1.5] text-slate-600" />
              <p className="text-xs font-semibold">No bookmarked posts</p>
              <p className="text-[10px] text-slate-600">Save posts from the home feed</p>
            </div>
          )
        )}

        {activeTab === "analytics" && isOwnProfile && (
          <div className="bg-slate-950/20 border border-slate-900 rounded-2xl p-6 space-y-6">
            <div>
              <h4 className="text-xs font-bold text-white tracking-wide">Follower Growth Analytics</h4>
              <p className="text-[10px] text-slate-500 leading-normal">Track your social reach performance over the months</p>
            </div>

            {/* Line chart widget */}
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ANALYTICS_DATA}>
                  <XAxis dataKey="month" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", fontSize: "11px" }}
                    labelStyle={{ fontWeight: "bold" }}
                  />
                  <Line type="monotone" dataKey="followers" stroke="#db2777" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Edit Profile Modal overlay */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            
            <div className="absolute inset-0" onClick={() => setIsEditing(false)} />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl z-10"
            >
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 mb-4">Edit Profile details</h3>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                
                {/* Name */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Display Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500"
                    required
                  />
                </div>

                {/* Avatar seed */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Avatar Image URL</label>
                  <input
                    type="text"
                    value={editAvatar}
                    onChange={(e) => setEditAvatar(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500"
                    required
                  />
                </div>

                {/* Bio text */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bio Biography</label>
                  <textarea
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    rows={3}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500 resize-none"
                  />
                </div>

                {/* Website */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Website URL</label>
                  <input
                    type="text"
                    value={editWebsite}
                    onChange={(e) => setEditWebsite(e.target.value)}
                    placeholder="example.com"
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500"
                  />
                </div>

                {/* Submit panel */}
                <div className="flex gap-3 pt-3 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-pink-600 hover:bg-pink-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>

              </form>
            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

"use client";

import React, { useState } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { Search, Heart, MessageCircle, User } from "lucide-react";

interface ExploreTabProps {
  onSelectUser: (username: string) => void;
}

export default function ExploreTab({ onSelectUser }: ExploreTabProps) {
  const { posts, users } = useInstagramData();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const cleanQuery = searchQuery.toLowerCase().trim();

  // Search filter
  const matchedUsers = cleanQuery 
    ? users.filter(u => u.username.toLowerCase().includes(cleanQuery) || u.name.toLowerCase().includes(cleanQuery))
    : [];

  const matchedPosts = cleanQuery
    ? posts.filter(p => p.caption.toLowerCase().includes(cleanQuery) || (p.location && p.location.toLowerCase().includes(cleanQuery)))
    : [];

  const EXPLORE_CATEGORIES = ["All", "Adventure 🌋", "Nature 🌿", "Technology 💻", "Culinary 🍕"];

  // Filter explore grid locally by categories
  const explorePosts = selectedCategory === "All"
    ? posts
    : posts.filter(p => {
        const cap = p.caption.toLowerCase();
        const loc = (p.location || "").toLowerCase();
        if (selectedCategory.includes("Adventure")) return loc.includes("park") || loc.includes("bali") || cap.includes("sunsets") || cap.includes("hiking");
        if (selectedCategory.includes("Nature")) return loc.includes("park") || loc.includes("bali") || cap.includes("nature") || cap.includes("mountain") || cap.includes("forest");
        if (selectedCategory.includes("Technology")) return cap.includes("code") || cap.includes("coding") || cap.includes("dev") || cap.includes("geek") || loc.includes("office");
        if (selectedCategory.includes("Culinary")) return cap.includes("pizza") || cap.includes("food") || cap.includes("cook") || cap.includes("recipe") || cap.includes("eat");
        return true;
      });

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 pb-20 select-none">
      
      {/* Search Input Box */}
      <div className="relative mb-4 max-w-md mx-auto">
        <Search size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search accounts, locations, tags..."
          className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-pink-500 transition-colors"
        />
      </div>

      {/* Category Pills Scroller */}
      {!searchQuery && (
        <div className="flex gap-2 justify-center overflow-x-auto pb-6 scrollbar-none">
          {EXPLORE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? "bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-md shadow-pink-600/10"
                  : "bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}


      {/* Search Results Display */}
      {searchQuery && (
        <div className="mb-8 max-w-md mx-auto space-y-4">
          
          {/* User Results */}
          {matchedUsers.length > 0 && (
            <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-3 space-y-2">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2">Accounts</h4>
              <div className="divide-y divide-slate-900/60">
                {matchedUsers.map(user => (
                  <div 
                    key={user.username}
                    onClick={() => onSelectUser(user.username)}
                    className="flex items-center gap-3 py-2 px-2 hover:bg-slate-900/50 rounded-lg cursor-pointer transition-colors"
                  >
                    <img 
                      src={user.avatar} 
                      alt={user.username} 
                      className="w-8 h-8 rounded-full border border-slate-800 object-cover" 
                    />
                    <div>
                      <h5 className="text-xs font-bold text-white">{user.username}</h5>
                      <p className="text-[10px] text-slate-400">{user.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Post Results */}
          {matchedPosts.length > 0 && (
            <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-3 space-y-2">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2">Posts Found</h4>
              <div className="grid grid-cols-4 gap-2">
                {matchedPosts.map(post => (
                  <div 
                    key={post.id}
                    onClick={() => onSelectUser(post.username)} // go to author's profile
                    className="aspect-square bg-slate-950 rounded-lg overflow-hidden border border-slate-800 cursor-pointer relative group"
                  >
                    <img 
                      src={post.imageUrl} 
                      alt="Thumbnail" 
                      className={`w-full h-full object-cover ${post.filter}`} 
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {matchedUsers.length === 0 && matchedPosts.length === 0 && (
            <p className="text-center text-xs text-slate-600 italic py-6">No matches found for "{searchQuery}"</p>
          )}

        </div>
      )}

      {/* Explore Grid Title */}
      {!searchQuery && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white tracking-wide">Explore Trending</h3>
          </div>

          {/* Checkerboard/Custom Grid Layout */}
          <div className="grid grid-cols-3 gap-1 md:gap-2">
            {explorePosts.map((post, index) => {
              // Create dynamic spans for a beautiful collage grid
              // Every 5th item spans 2 rows
              const isFeature = index % 5 === 2;

              return (
                <div
                  key={post.id}
                  onClick={() => onSelectUser(post.username)}
                  className={`relative aspect-square bg-slate-950 overflow-hidden border border-slate-900 rounded-lg group cursor-pointer ${
                    isFeature ? "row-span-2 col-span-1 h-full" : ""
                  }`}
                >
                  <img
                    src={post.imageUrl}
                    alt="Explore detail"
                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${post.filter}`}
                  />
                  
                  {/* Hover stats overlays */}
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
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}

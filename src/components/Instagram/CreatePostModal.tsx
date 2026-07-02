"use client";

import React, { useState } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { X, Sparkles, MapPin, Image as ImageIcon } from "lucide-react";
import { motion } from "framer-motion";

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INSTAGRAM_FILTERS = [
  { name: "Normal", value: "normal", css: "" },
  { name: "Clarendon", value: "clarendon", css: "contrast-125 brightness-95 saturate-110" },
  { name: "Vintage", value: "vintage", css: "sepia-[0.35] contrast-95 saturate-75 brightness-95" },
  { name: "Cool Drift", value: "cool", css: "hue-rotate-15 saturate-90 brightness-105" },
  { name: "Warm Glow", value: "warm", css: "sepia-[0.15] saturate-125 contrast-105" },
  { name: "Grayscale", value: "grayscale", css: "grayscale" },
  { name: "Sepia Tone", value: "sepia", css: "sepia" }
];

const RANDOM_UNSPLASH_IMAGES = [
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&auto=format&fit=crop&q=80", // lake reflection
  "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=800&auto=format&fit=crop&q=80", // forest path
  "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800&auto=format&fit=crop&q=80", // suspension bridge
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&auto=format&fit=crop&q=80", // misty landscape
  "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=800&auto=format&fit=crop&q=80", // lush trees
  "https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=800&auto=format&fit=crop&q=80", // vibrant flowers
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&auto=format&fit=crop&q=80", // sunbeams through trees
  "https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=800&auto=format&fit=crop&q=80"  // mountain reflection
];

const POPULAR_SONGS = [
  "None",
  "Chill Lofi Beats ☕",
  "Sunset Boulevard 🌅",
  "Synthwave Drive 🌃",
  "Summer Acoustic Cafe 🎸",
  "Tech House Energy ⚡"
];

export default function CreatePostModal({ isOpen, onClose }: CreatePostModalProps) {
  const { addPost } = useInstagramData();
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [music, setMusic] = useState("None");
  const [selectedFilter, setSelectedFilter] = useState(INSTAGRAM_FILTERS[0]);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleRandomImage = () => {
    const randomIndex = Math.floor(Math.random() * RANDOM_UNSPLASH_IMAGES.length);
    setImageUrl(RANDOM_UNSPLASH_IMAGES[randomIndex]);
    setError("");
  };

  const handleShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) {
      setError("Please provide an image URL or choose a random one.");
      return;
    }
    
    // Add post with chosen CSS filter and music
    addPost(imageUrl, caption, location, selectedFilter.css, music === "None" ? undefined : music);
    
    // Reset form and close modal
    setImageUrl("");
    setCaption("");
    setLocation("");
    setMusic("None");
    setSelectedFilter(INSTAGRAM_FILTERS[0]);
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 select-none">
      
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl h-[90vh] md:h-[600px]">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer z-30 bg-slate-950/60 p-1.5 rounded-full"
        >
          <X size={18} />
        </button>

        {/* Left Side: Image Preview & Selector */}
        <div className="flex-1 bg-black flex flex-col justify-center items-center relative border-b md:border-b-0 md:border-r border-slate-800 h-1/2 md:h-full">
          {imageUrl ? (
            <div className="relative w-full h-full flex items-center justify-center bg-slate-950 overflow-hidden">
              <img 
                src={imageUrl} 
                alt="Upload preview" 
                className={`max-w-full max-h-full object-contain transition-all duration-200 ${selectedFilter.css}`}
              />
              <button
                onClick={() => setImageUrl("")}
                className="absolute bottom-3 left-3 bg-black/60 hover:bg-black/90 text-white text-xs px-3 py-1.5 rounded-full transition-all cursor-pointer font-semibold"
              >
                Change Image
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 p-6 text-center">
              <ImageIcon className="w-12 h-12 text-slate-600" />
              <h3 className="text-sm font-bold text-slate-300">Share your story</h3>
              <p className="text-xs text-slate-500 max-w-[200px]">Provide an image URL or let us generate one for you</p>
              
              <div className="flex flex-col gap-2.5 w-full max-w-xs mt-3">
                <input 
                  type="text" 
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setError("");
                  }}
                  placeholder="Paste Image URL..." 
                  className="px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500 placeholder:text-slate-600"
                />
                
                <span className="text-[10px] text-slate-500 font-bold uppercase">or</span>
                
                <button
                  type="button"
                  onClick={handleRandomImage}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 bg-gradient-to-r from-pink-600 to-purple-600 hover:opacity-90 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all shadow-md shadow-pink-600/10 active:scale-[0.98]"
                >
                  <Sparkles size={14} />
                  <span>Random Premium Image</span>
                </button>
              </div>
              {error && <p className="text-red-400 text-[10px] mt-2 font-medium">{error}</p>}
            </div>
          )}
        </div>

        {/* Right Side: Filters, Details & Submit */}
        <form onSubmit={handleShare} className="w-full md:w-80 bg-slate-900 p-5 flex flex-col justify-between h-1/2 md:h-full">
          
          <div className="space-y-4 overflow-y-auto pr-1">
            <h3 className="text-sm font-bold text-white border-b border-slate-800/80 pb-2.5">Create New Post</h3>

            {/* Filter Selection Grid */}
            {imageUrl && (
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Select Filter</label>
                <div className="grid grid-cols-3 gap-2">
                  {INSTAGRAM_FILTERS.map((filt) => (
                    <button
                      type="button"
                      key={filt.value}
                      onClick={() => setSelectedFilter(filt)}
                      className={`p-1.5 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer text-center truncate ${
                        selectedFilter.value === filt.value 
                          ? "border-pink-500 bg-pink-500/10 text-pink-400 font-bold" 
                          : "border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      {filt.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Caption Textarea */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Write Caption</label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a caption... #nature #coding"
                rows={4}
                className="w-full p-3 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-pink-500 resize-none"
              />
            </div>

            {/* Location Tag */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Add Location</label>
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-3 text-slate-500" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Paris, France"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-pink-500"
                />
              </div>
            </div>

            {/* Music Track Selector */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Add Music</label>
              <select
                value={music}
                onChange={(e) => setMusic(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500"
              >
                {POPULAR_SONGS.map((song) => (
                  <option key={song} value={song} className="bg-slate-900 text-white">
                    {song}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80">
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-pink-600 to-purple-600 hover:opacity-90 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-pink-600/10 cursor-pointer active:scale-[0.98]"
            >
              Share Post
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}

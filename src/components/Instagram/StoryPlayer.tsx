"use client";

import React, { useEffect, useState } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { X, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function StoryPlayer() {
  const {
    stories,
    activeStoryUser,
    closeStoryViewer,
    users,
    commentPost,
    likePost
  } = useInstagramData();

  const [storyIndex, setStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  // Filter stories for active user
  const userStories = stories.filter(s => s.username === activeStoryUser);
  const activeStory = userStories[storyIndex];
  const storyUserObj = users.find(u => u.username === activeStoryUser);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeStoryViewer();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [storyIndex, userStories]);

  // Story Autoplay & Progress Timer
  useEffect(() => {
    if (!activeStory) return;

    setProgress(0);
    const duration = 5000; // 5 seconds per story
    const intervalTime = 50;
    const increment = (intervalTime / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          handleNext();
          return 100;
        }
        return prev + increment;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [storyIndex, activeStoryUser]);

  if (!activeStoryUser || userStories.length === 0 || !activeStory) return null;

  const handleNext = () => {
    if (storyIndex < userStories.length - 1) {
      setStoryIndex(prev => prev + 1);
      setProgress(0);
    } else {
      closeStoryViewer();
      setStoryIndex(0);
    }
  };

  const handlePrev = () => {
    if (storyIndex > 0) {
      setStoryIndex(prev => prev - 1);
      setProgress(0);
    }
  };

  const sendReaction = (emoji: string) => {
    // Show a floating emoji reaction, play a sound, and add notification
    // Let's just simulate it. Can comment on the active user profile or mock log.
    try {
      const activeCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = activeCtx.createOscillator();
      const gain = activeCtx.createGain();
      osc.connect(gain);
      gain.connect(activeCtx.destination);
      osc.frequency.setValueAtTime(400, activeCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, activeCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.1, activeCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0, activeCtx.currentTime + 0.15);
      osc.start();
      osc.stop(activeCtx.currentTime + 0.15);
    } catch(e){}
    
    // Quick notification alerts user they reacted
    alert(`Reacted with ${emoji} to ${activeStoryUser}'s story!`);
  };

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center select-none">
      
      {/* Background blur image */}
      <div 
        className="absolute inset-0 opacity-20 blur-3xl bg-cover bg-center pointer-events-none"
        style={{ backgroundImage: `url(${activeStory.imageUrl})` }}
      />

      <div className="relative w-full max-w-md h-full md:h-[85vh] md:max-h-[800px] bg-slate-950 md:rounded-2xl overflow-hidden flex flex-col z-10 shadow-2xl border border-slate-800">
        
        {/* Progress Bars */}
        <div className="absolute top-3 left-4 right-4 z-20 flex gap-1">
          {userStories.map((s, idx) => (
            <div key={s.id} className="h-1 bg-slate-800 rounded-full flex-1 overflow-hidden">
              <div 
                className="h-full bg-white transition-all duration-75 ease-linear"
                style={{ 
                  width: idx < storyIndex ? "100%" : idx === storyIndex ? `${progress}%` : "0%" 
                }}
              />
            </div>
          ))}
        </div>

        {/* Story Header */}
        <div className="absolute top-6 left-4 right-4 z-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img 
              src={storyUserObj?.avatar} 
              alt={activeStoryUser} 
              className="w-8 h-8 rounded-full border border-white object-cover" 
            />
            <span className="text-white text-xs font-bold font-sans">{activeStoryUser}</span>
            <span className="text-slate-400 text-[10px]">
              {new Date(activeStory.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <button 
            onClick={closeStoryViewer}
            className="p-1 rounded-full bg-black/40 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Story Content image */}
        <div className="flex-1 flex items-center justify-center relative bg-slate-950">
          <img 
            src={activeStory.imageUrl} 
            alt="Story content" 
            className="w-full max-h-full object-contain"
          />

          {/* Invisible click targets for navigation */}
          <div className="absolute inset-y-0 left-0 w-1/4 cursor-pointer" onClick={handlePrev} />
          <div className="absolute inset-y-0 right-0 w-1/4 cursor-pointer" onClick={handleNext} />
        </div>

        {/* Reaction tray & message composer */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-900/60 z-20 flex flex-col gap-3">
          <div className="flex justify-around py-1">
            {["❤️", "😂", "😮", "😢", "👏", "🔥"].map(emoji => (
              <button 
                key={emoji} 
                onClick={() => sendReaction(emoji)}
                className="text-2xl hover:scale-125 transition-transform active:scale-95 cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation buttons - Desktop only */}
        {storyIndex > 0 && (
          <button 
            onClick={handlePrev}
            className="hidden md:flex absolute -left-12 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900 border border-slate-800 items-center justify-center text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ChevronLeft size={24} />
          </button>
        )}
        <button 
          onClick={handleNext}
          className="hidden md:flex absolute -right-12 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900 border border-slate-800 items-center justify-center text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ChevronRight size={24} />
        </button>

      </div>
    </div>
  );
}

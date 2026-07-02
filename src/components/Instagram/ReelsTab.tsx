"use client";

import React, { useState, useRef, useEffect } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { Heart, MessageCircle, Send, Music, Play, Pause } from "lucide-react";
import { motion } from "framer-motion";

interface ReelItem {
  id: string;
  username: string;
  avatar: string;
  videoUrl: string;
  caption: string;
  likes: number;
  comments: number;
  audioName: string;
}

const REELS_DATA: ReelItem[] = [
  {
    id: "reel_1",
    username: "sarah_23",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waves-breaking-in-the-ocean-1527-large.mp4",
    caption: "Ocean waves crashing 🌊 Nature is therapeutic. #travel #ocean",
    likes: 843,
    comments: 42,
    audioName: "Original Audio - sarah_23"
  },
  {
    id: "reel_2",
    username: "john.doe",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-sign-lighting-39906-large.mp4",
    caption: "Late night coding vibes under neon signs 💻💡 #cyberpunk #developer",
    likes: 1205,
    comments: 98,
    audioName: "Synthwave Beats - Lofi coder"
  },
  {
    id: "reel_3",
    username: "samh_23",
    avatar: "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=100&auto=format&fit=crop&q=60",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4",
    caption: "Morning walks in the forest stream ☀️🌲 Peace of mind. #nature #relax",
    likes: 671,
    comments: 19,
    audioName: "Birdsongs & Stream - Nature Sound"
  }
];

export default function ReelsTab() {
  const { soundEnabled } = useInstagramData();
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [likedReels, setLikedReels] = useState<{ [id: string]: boolean }>({});
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    // Play the active video and pause others
    videoRefs.current.forEach((video, index) => {
      if (video) {
        if (index === activeReelIndex && isPlaying) {
          video.play().catch(err => console.log("Video auto play prevented", err));
          video.muted = !soundEnabled;
        } else {
          video.pause();
        }
      }
    });
  }, [activeReelIndex, isPlaying, soundEnabled]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleLike = (id: string) => {
    setLikedReels(prev => {
      const nextState = !prev[id];
      if (nextState) {
        // play simple heart audio
        try {
          const actx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = actx.createOscillator();
          const gain = actx.createGain();
          osc.connect(gain); gain.connect(actx.destination);
          osc.frequency.setValueAtTime(200, actx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(400, actx.currentTime + 0.1);
          gain.gain.setValueAtTime(0.15, actx.currentTime);
          gain.gain.linearRampToValueAtTime(0, actx.currentTime + 0.1);
          osc.start(); osc.stop(actx.currentTime + 0.1);
        } catch(e){}
      }
      return { ...prev, [id]: nextState };
    });
  };

  return (
    <div className="h-[calc(100vh-4rem)] md:h-screen w-full flex items-center justify-center bg-black select-none overflow-hidden pb-16 md:pb-0">
      
      <div className="relative w-full max-w-[360px] h-[90vh] md:max-h-[700px] bg-slate-950 rounded-2xl overflow-y-scroll snap-y snap-mandatory scrollbar-none border border-slate-900 shadow-2xl">
        
        {REELS_DATA.map((reel, index) => {
          const isLiked = likedReels[reel.id];
          const likeCount = isLiked ? reel.likes + 1 : reel.likes;

          return (
            <div 
              key={reel.id} 
              className="relative w-full h-[90vh] md:h-[698px] snap-start snap-always flex flex-col justify-end"
              onScroll={() => {
                // Determine which video is in view
                // Since each item is the container height, we calculate by index
              }}
              onMouseEnter={() => {
                setActiveReelIndex(index);
                setIsPlaying(true);
              }}
            >
              
              {/* Vertical Video Element */}
              <video
                ref={(el) => { videoRefs.current[index] = el; }}
                src={reel.videoUrl}
                className="absolute inset-0 w-full h-full object-cover cursor-pointer"
                loop
                playsInline
                onClick={togglePlay}
              />

              {/* Dark Gradient bottom shadow */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />

              {/* Pause Icon Indicator Overlay */}
              {!isPlaying && (
                <div 
                  className="absolute inset-0 flex items-center justify-center pointer-events-none cursor-pointer"
                  onClick={togglePlay}
                >
                  <div className="p-4 rounded-full bg-black/50 text-white animate-ping">
                    <Pause size={28} />
                  </div>
                </div>
              )}

              {/* Reels Details & Caption Overlay */}
              <div className="relative z-10 p-4 text-white space-y-3 pr-14 select-none">
                
                <div className="flex items-center gap-2.5">
                  <img 
                    src={reel.avatar} 
                    alt={reel.username} 
                    className="w-7 h-7 rounded-full border border-slate-800 object-cover" 
                  />
                  <span className="text-xs font-bold font-sans">{reel.username}</span>
                  <button className="text-[10px] border border-white/40 px-2 py-0.5 rounded-md hover:bg-white/10 transition-colors font-bold uppercase tracking-wider">
                    Follow
                  </button>
                </div>

                <p className="text-xs font-sans leading-relaxed text-slate-200">
                  {reel.caption}
                </p>

                {/* Audio Music bar */}
                <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                  <Music size={12} className="animate-spin duration-[4s]" />
                  <span className="font-mono tracking-wide">{reel.audioName}</span>
                </div>
              </div>

              {/* Right Side Buttons Panel */}
              <div className="absolute right-3 bottom-6 z-10 flex flex-col items-center gap-5 text-white">
                
                {/* Like Button */}
                <div className="flex flex-col items-center gap-1">
                  <button 
                    onClick={() => handleLike(reel.id)}
                    className="p-2.5 rounded-full bg-black/40 hover:bg-black/60 active:scale-90 transition-transform cursor-pointer"
                  >
                    <Heart 
                      size={20} 
                      className={isLiked ? "text-pink-600 fill-pink-600 scale-110" : "text-white"} 
                    />
                  </button>
                  <span className="text-[10px] font-bold">{likeCount}</span>
                </div>

                {/* Comment Button */}
                <div className="flex flex-col items-center gap-1">
                  <button className="p-2.5 rounded-full bg-black/40 hover:bg-black/60 active:scale-90 transition-transform cursor-pointer">
                    <MessageCircle size={20} />
                  </button>
                  <span className="text-[10px] font-bold">{reel.comments}</span>
                </div>

                {/* Share Button */}
                <button className="p-2.5 rounded-full bg-black/40 hover:bg-black/60 active:scale-90 transition-transform cursor-pointer">
                  <Send size={18} />
                </button>

                {/* Spinning audio disc icon */}
                <div className="w-8 h-8 rounded-full border border-slate-700 bg-slate-900 flex items-center justify-center animate-spin duration-[6s] mt-2">
                  <img src={reel.avatar} className="w-6 h-6 rounded-full" />
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}

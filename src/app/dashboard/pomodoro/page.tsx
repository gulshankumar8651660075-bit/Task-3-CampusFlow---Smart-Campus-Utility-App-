"use client";

import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Timer, Sparkles, Volume2, VolumeX, CheckCircle2, Moon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const PRESETS = [
  { name: "Focus Work", minutes: 25, label: "work", color: "text-indigo-500 border-indigo-500/20 bg-indigo-500/5" },
  { name: "Short Break", minutes: 5, label: "short", color: "text-emerald-500 border-emerald-500/20 bg-emerald-500/5" },
  { name: "Long Break", minutes: 15, label: "long", color: "text-blue-500 border-blue-500/20 bg-blue-500/5" },
];

const SOUNDS = [
  { id: "lofi", name: "Lofi Beats", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" }, // standard demo audio
  { id: "rain", name: "Rainy Cafe", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: "waves", name: "Ocean Waves", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
  { id: "white", name: "Deep Focus Noise", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3" },
];

export default function PomodoroTimerPage() {
  const [activePreset, setActivePreset] = useState(PRESETS[0]);
  const [secondsLeft, setSecondsLeft] = useState(PRESETS[0].minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  
  // Analytics
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [minutesFocused, setMinutesFocused] = useState(0);

  // Audio state
  const [activeSoundId, setActiveSoundId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Timer reference
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Sync timer when preset changes
    setSecondsLeft(activePreset.minutes * 60);
    setIsRunning(false);
  }, [activePreset]);

  // Main countdown ticker loop
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, activePreset]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    
    // Play alert sound
    try {
      const alarm = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-500.wav");
      alarm.volume = 0.5;
      alarm.play();
    } catch (e) {
      console.warn("Failed to play audio alert", e);
    }

    // Trigger confetti
    import("canvas-confetti").then((confetti) => {
      confetti.default({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
    });

    if (activePreset.label === "work") {
      setSessionsCompleted((prev) => prev + 1);
      setMinutesFocused((prev) => prev + activePreset.minutes);
    }
    
    alert(`🎉 session complete! Take a break.`);
    setSecondsLeft(activePreset.minutes * 60);
  };

  const handleToggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(activePreset.minutes * 60);
  };

  // Toggle audio stream
  const handleToggleSound = (sound: typeof SOUNDS[number]) => {
    if (activeSoundId === sound.id) {
      // Pause current
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setActiveSoundId(null);
    } else {
      // Play new
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setActiveSoundId(sound.id);
      
      const newAudio = new Audio(sound.url);
      newAudio.loop = true;
      newAudio.volume = 0.3;
      newAudio.play().catch((e) => console.log("Audio play blocked by browser config", e));
      audioRef.current = newAudio;
    }
  };

  // Cleanup audio stream on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Format Helper
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const progressPercent = (secondsLeft / (activePreset.minutes * 60)) * 100;

  return (
    <div className="space-y-6 pb-10 select-none">
      {/* Header Panel */}
      <div>
        <h2 className="text-2xl font-heading font-extrabold tracking-tight">Focus study Center</h2>
        <p className="text-xs text-muted-text">Boost productivity using the Pomodoro time blocks technique</p>
      </div>

      {/* Primary Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Pomodoro Clock & Presets */}
        <div className="lg:col-span-8 p-6 md:p-8 rounded-3xl bg-card border border-border flex flex-col items-center justify-center shadow-sm relative overflow-hidden">
          {/* Preset Buttons */}
          <div className="flex gap-2 mb-8 bg-muted-bg p-1 rounded-2xl w-full max-w-sm justify-between">
            {PRESETS.map((p) => {
              const isActive = activePreset.name === p.name;
              return (
                <button
                  key={p.name}
                  onClick={() => setActivePreset(p)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-card text-foreground shadow border border-border"
                      : "text-muted-text hover:text-foreground"
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>

          {/* Time display circular progress card */}
          <div className="relative w-56 h-56 flex items-center justify-center mb-8">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="112"
                cy="112"
                r="98"
                stroke="var(--border)"
                strokeWidth="6"
                fill="transparent"
              />
              <motion.circle
                cx="112"
                cy="112"
                r="98"
                stroke={activePreset.label === "work" ? "#6366f1" : activePreset.label === "short" ? "#10b981" : "#3b82f6"}
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={615} // 2 * pi * r = 2 * 3.14159 * 98 = 615
                animate={{ strokeDashoffset: 615 - (615 * progressPercent) / 100 }}
                transition={{ duration: 0.2 }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-4xl md:text-5xl font-black text-foreground tracking-tight font-mono">
                {formatTime(secondsLeft)}
              </span>
              <span className="text-[9px] text-muted-text uppercase font-bold tracking-wider mt-1">
                {activePreset.label === "work" ? "Stay focused" : "Rest block"}
              </span>
            </div>
          </div>

          {/* Clock controls */}
          <div className="flex gap-4">
            <button
              onClick={handleReset}
              className="p-3.5 rounded-2xl border border-border bg-card hover:bg-muted-bg text-muted-text hover:text-foreground cursor-pointer transition-all active:scale-[0.95]"
              aria-label="Reset Timer"
            >
              <RotateCcw size={18} />
            </button>
            <button
              onClick={handleToggleTimer}
              className="px-8 py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold hover:bg-primary/95 shadow-md shadow-primary/25 cursor-pointer flex items-center gap-2 transition-all active:scale-[0.98]"
            >
              {isRunning ? (
                <>
                  <Pause size={18} fill="currentColor" />
                  <span>Pause Timer</span>
                </>
              ) : (
                <>
                  <Play size={18} fill="currentColor" />
                  <span>Start session</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Audio Atmosphere & Daily Progress */}
        <div className="lg:col-span-4 space-y-6">
          {/* Daily metrics summary */}
          <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
            <h3 className="font-heading font-extrabold text-sm mb-4 flex items-center gap-1.5">
              <Sparkles className="text-yellow-500 w-4 h-4" />
              Focus Log
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-muted-bg/30 border border-border rounded-xl">
                <span className="text-[10px] text-muted-text uppercase block font-semibold">Blocks Done</span>
                <span className="text-xl font-black text-foreground">{sessionsCompleted}</span>
              </div>
              <div className="p-4 bg-muted-bg/30 border border-border rounded-xl">
                <span className="text-[10px] text-muted-text uppercase block font-semibold">Total Minutes</span>
                <span className="text-xl font-black text-foreground">{minutesFocused}m</span>
              </div>
            </div>
          </div>

          {/* Soundscapes ambient console */}
          <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
            <h3 className="font-heading font-extrabold text-sm mb-4 flex items-center gap-1.5">
              <Volume2 className="text-primary w-4.5 h-4.5" />
              Ambient Soundscapes
            </h3>

            <div className="space-y-3">
              {SOUNDS.map((sound) => {
                const isPlaying = activeSoundId === sound.id;
                
                return (
                  <div
                    key={sound.id}
                    className="p-3.5 rounded-xl border border-border flex items-center justify-between hover:bg-muted-bg/10 transition-colors"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-foreground">{sound.name}</h4>
                      <span className="text-[9px] text-muted-text mt-0.5 block">
                        {isPlaying ? "Streaming focus loop..." : "Idle background"}
                      </span>
                    </div>

                    <button
                      onClick={() => handleToggleSound(sound)}
                      className={`p-2 rounded-lg cursor-pointer transition-all ${
                        isPlaying
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted-bg text-muted-text hover:text-foreground"
                      }`}
                    >
                      {isPlaying ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

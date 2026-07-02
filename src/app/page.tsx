"use client";

import React, { useState, useEffect } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, Sparkles, BookOpen, AlertCircle, Eye, EyeOff, Film, Heart, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function InstagramAuthPage() {
  const { currentUser, loginUser, signupUser } = useInstagramData();
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);

  // Form States
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (currentUser) {
      router.push("/dashboard");
    }
  }, [currentUser, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        if (!username) {
          setError("Please enter your username.");
          setLoading(false);
          return;
        }
        const res = await loginUser(username);
        if (!res.success) {
          setError(res.error || "Authentication failed.");
        }
      } else {
        if (!username || !name || !email) {
          setError("Please fill in all required fields.");
          setLoading(false);
          return;
        }
        const res = await signupUser(username, name, email, avatar, bio);
        if (!res.success) {
          setError(res.error || "Signup failed.");
        }
      }
    } catch (err: any) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (usr: string) => {
    setError("");
    setLoading(true);
    await loginUser(usr);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#050508] text-[#f8fafc] flex flex-col justify-center relative overflow-hidden font-sans select-none">
      {/* Premium Instagram Glow Background */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#818cf8]/15 rounded-full blur-[140px] animate-pulse duration-[8s]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#ec4899]/10 rounded-full blur-[140px] animate-pulse duration-[10s]" />
      <div className="absolute top-[30%] left-[40%] w-[40%] h-[40%] bg-[#f59e0b]/5 rounded-full blur-[120px]" />

      <div className="container mx-auto px-4 py-8 max-w-6xl grid md:grid-cols-12 gap-8 items-center z-10">
        
        {/* Left Side: Mockup Frame/Pitch */}
        <div className="md:col-span-6 space-y-6 hidden lg:block pr-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-[#ee2a7b]/20">
              📸
            </div>
            <span className="font-bold text-2xl tracking-tight bg-gradient-to-r from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] bg-clip-text text-transparent">
              InstaClone
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="space-y-4"
          >
            <h2 className="text-4xl lg:text-5xl font-extrabold leading-tight">
              Create. Share. <br />
              <span className="bg-gradient-to-r from-pink-500 to-violet-400 bg-clip-text text-transparent">Connect with Friends.</span>
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              A premium, high-fidelity social workspace. Experience stories, reels, messaging, and post customization with advanced filters.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="grid grid-cols-2 gap-4 pt-4"
          >
            {[
              { title: "Dynamic Stories", desc: "Share your daily moments with friends.", icon: Sparkles, color: "text-amber-400" },
              { title: "Filters & Posts", desc: "Transform your photos with premium filters.", icon: BookOpen, color: "text-pink-400" },
              { title: "Direct Messages", desc: "Instant messages with typing simulation.", icon: MessageCircle, color: "text-indigo-400" },
              { title: "Reels Scroller", desc: "Enjoy a vertical feed of short videos.", icon: Film, color: "text-red-400" },
            ].map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div key={i} className="p-4 rounded-2xl bg-slate-900/30 border border-slate-800/80 hover:border-slate-700/80 transition-all hover:bg-slate-900/50">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Icon className={`w-4 h-4 ${feat.color}`} />
                    <h4 className="text-xs font-bold text-white">{feat.title}</h4>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">{feat.desc}</p>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Right Side: Authentication Panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="col-span-12 lg:col-span-6 max-w-md mx-auto w-full"
        >
          <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl relative">
            
            {/* Header Mobile Logo */}
            <div className="lg:hidden flex flex-col items-center justify-center gap-2 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-[#ee2a7b]/10">
                📸
              </div>
              <span className="font-semibold text-2xl tracking-tight bg-gradient-to-r from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] bg-clip-text text-transparent">
                InstaClone
              </span>
            </div>

            {/* Logo and Switcher */}
            <div className="mb-6 hidden lg:block text-center">
              <span className="font-serif italic font-extrabold text-4xl bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent tracking-wide">
                InstaClone
              </span>
              <p className="text-xs text-slate-400 mt-2">
                {isLogin ? "Sign in to connect with your friends." : "Create your social profile to get started."}
              </p>
            </div>

            {/* Error alerts */}
            {error && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle size={14} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Authentication Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Username Input */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Username</label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="john.doe"
                    className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-500/20 focus:outline-none text-sm transition-all placeholder:text-slate-600"
                    required
                  />
                </div>
              </div>

              {!isLogin && (
                <>
                  {/* Full Name */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Full Name</label>
                    <div className="relative">
                      <User size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-500/20 focus:outline-none text-sm transition-all placeholder:text-slate-600"
                        required
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Email Address</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john.doe@gmail.com"
                        className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-500/20 focus:outline-none text-sm transition-all placeholder:text-slate-600"
                        required
                      />
                    </div>
                  </div>

                  {/* Bio */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Bio</label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell us about yourself..."
                      rows={2}
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-500/20 focus:outline-none text-sm transition-all placeholder:text-slate-600 resize-none"
                    />
                  </div>

                  {/* Avatar Seed */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Avatar URL (Optional)</label>
                    <input
                      type="text"
                      value={avatar}
                      onChange={(e) => setAvatar(e.target.value)}
                      placeholder="https://example.com/avatar.jpg"
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-500/20 focus:outline-none text-sm transition-all placeholder:text-slate-600"
                    />
                  </div>
                </>
              )}

              {/* Password */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Password</label>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-3.5 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-500/20 focus:outline-none text-sm transition-all placeholder:text-slate-600"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:opacity-90 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-pink-600/15 active:scale-[0.99] mt-2 cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>{isLogin ? "Log In" : "Sign Up"}</span>
                )}
              </button>
            </form>

            {/* Toggle Login/Signup */}
            <div className="mt-6 text-center text-xs text-slate-400">
              <span>{isLogin ? "Don't have an account?" : "Already have an account?"} </span>
              <button
                onClick={() => {
                  setError("");
                  setIsLogin(!isLogin);
                }}
                className="text-pink-400 hover:text-pink-300 font-semibold cursor-pointer"
              >
                {isLogin ? "Sign up" : "Log in"}
              </button>
            </div>

            {/* Quick Demo Access Options */}
            <div className="mt-6 pt-6 border-t border-slate-800/80">
              <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block text-center mb-3">
                Quick Demo Access
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { username: "john.doe", label: "john.doe (Dev)", color: "border-indigo-800/40 hover:border-indigo-600 text-indigo-400" },
                  { username: "sarah_23", label: "sarah_23 (Travel)", color: "border-pink-800/40 hover:border-pink-600 text-pink-400" },
                  { username: "rohit.dev", label: "rohit.dev (Geek)", color: "border-purple-800/40 hover:border-purple-600 text-purple-400" },
                  { username: "jessica.a", label: "jessica.a (Life)", color: "border-amber-800/40 hover:border-amber-600 text-amber-400" }
                ].map((item) => (
                  <button
                    key={item.username}
                    onClick={() => handleQuickLogin(item.username)}
                    disabled={loading}
                    className={`flex items-center justify-center py-2.5 px-3 rounded-xl border bg-slate-950/40 hover:bg-slate-900/60 text-xs font-semibold cursor-pointer transition-all hover:scale-[1.01] ${item.color}`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
            
          </div>
        </motion.div>
      </div>
    </div>
  );
}

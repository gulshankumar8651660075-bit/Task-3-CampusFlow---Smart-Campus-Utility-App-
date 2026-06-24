"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, Hash, BookOpen, AlertCircle, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthPage() {
  const { user, login, signup, loading } = useAuth();
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  
  // Login Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Signup Form States
  const [name, setName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [branch, setBranch] = useState("");
  
  const [error, setError] = useState("");

  useEffect(() => {
    // If already logged in, go straight to dashboard
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all credentials.");
      return;
    }

    if (isLogin) {
      const res = await login(email, password);
      if (!res.success) {
        setError(res.error || "Authentication failed.");
      }
    } else {
      if (!name || !rollNo || !branch) {
        setError("Please fill in all signup details.");
        return;
      }
      const res = await signup(name, email, rollNo, branch, password);
      if (!res.success) {
        setError(res.error || "Signup failed.");
      }
    }
  };

  const handleQuickLogin = async (role: "student" | "admin") => {
    setError("");
    const targetEmail = role === "admin" ? "admin@campus.edu" : "rohan.sharma@campus.edu";
    await login(targetEmail, "password123");
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-[#f8fafc] flex flex-col justify-center relative overflow-hidden font-sans select-none">
      {/* Dynamic background glow shapes */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/10 rounded-full blur-[120px]" />

      <div className="container mx-auto px-4 py-8 max-w-6xl grid md:grid-cols-12 gap-8 items-center z-10">
        
        {/* Left Side: App Pitch & Features List */}
        <div className="md:col-span-6 space-y-6 hidden md:block pr-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-indigo-600/30">
              R
            </div>
            <span className="font-heading font-black text-2xl tracking-tight bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              ReadyNest Smart Campus
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-4"
          >
            <h2 className="text-4xl lg:text-5xl font-heading font-extrabold leading-tight">
              Organize. Manage. <br />
              <span className="text-indigo-400">Simplify Campus Life.</span>
            </h2>
            <p className="text-muted-text text-sm leading-relaxed max-w-md">
              A comprehensive student utility suite to coordinate daily timetables, assignment tasks, attendance targets, campus announcements, focus sessions, and expense budgets.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-2 gap-4 pt-4"
          >
            {[
              { title: "Smart Timetable", desc: "Organize calendar classes & locations." },
              { title: "Task Tracking", desc: "Never miss assignment submissions." },
              { title: "Attendance Advisor", desc: "Calculate margins to stay above 75%." },
              { title: "Focus & Budgets", desc: "Pomodoro timer & allowance manager." },
            ].map((feat, i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 hover:border-slate-700 transition-colors">
                <h4 className="text-sm font-semibold text-white mb-1">{feat.title}</h4>
                <p className="text-xs text-muted-text">{feat.desc}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right Side: Authentication Panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="md:col-span-6 max-w-md mx-auto w-full"
        >
          <div className="glass border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl relative">
            
            {/* Header Mobile Logo */}
            <div className="md:hidden flex items-center justify-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-extrabold text-sm">
                R
              </div>
              <span className="font-heading font-extrabold text-lg text-white">ReadyNest Campus</span>
            </div>

            {/* Title / Switcher */}
            <div className="mb-6">
              <h3 className="font-heading font-extrabold text-2xl mb-1 text-center md:text-left">
                {isLogin ? "Sign In" : "Create Account"}
              </h3>
              <p className="text-xs text-muted-text text-center md:text-left">
                {isLogin ? "Welcome back! Access your university workspace." : "Get started with your student utility dashboard."}
              </p>
            </div>

            {/* Errors */}
            {error && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle size={14} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  {/* Full Name */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-muted-text tracking-wider uppercase">Full Name</label>
                    <div className="relative">
                      <User size={16} className="absolute left-3.5 top-3.5 text-muted-text" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Rohan Sharma"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 focus:outline-none text-sm transition-all placeholder:text-slate-600"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Roll No */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-muted-text tracking-wider uppercase">Roll Number</label>
                      <div className="relative">
                        <Hash size={16} className="absolute left-3.5 top-3.5 text-muted-text" />
                        <input
                          type="text"
                          value={rollNo}
                          onChange={(e) => setRollNo(e.target.value)}
                          placeholder="CSE-2024-089"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 focus:outline-none text-sm transition-all placeholder:text-slate-600"
                          required
                        />
                      </div>
                    </div>
                    {/* Branch */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-muted-text tracking-wider uppercase">Branch / Dept</label>
                      <div className="relative">
                        <BookOpen size={16} className="absolute left-3.5 top-3.5 text-muted-text" />
                        <input
                          type="text"
                          value={branch}
                          onChange={(e) => setBranch(e.target.value)}
                          placeholder="CSE"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 focus:outline-none text-sm transition-all placeholder:text-slate-600"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Email Address */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-muted-text tracking-wider uppercase">University Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-3.5 text-muted-text" />
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@campus.edu"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 focus:outline-none text-sm transition-all placeholder:text-slate-600"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-semibold text-muted-text tracking-wider uppercase">Password</label>
                  {isLogin && (
                    <button type="button" className="text-[10px] text-indigo-400 hover:text-indigo-300 font-medium">
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3.5 text-muted-text" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 focus:border-indigo-500 focus:outline-none text-sm transition-all placeholder:text-slate-600"
                    required
                  />
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-indigo-600/20 active:scale-[0.98] mt-2 cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>{isLogin ? "Authenticate Session" : "Create My Space"}</span>
                )}
              </button>
            </form>

            {/* Toggle Login/Signup */}
            <div className="mt-6 text-center text-xs text-muted-text">
              <span>{isLogin ? "New to ReadyNest?" : "Already have a workspace?"} </span>
              <button
                onClick={() => {
                  setError("");
                  setIsLogin(!isLogin);
                }}
                className="text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
              >
                {isLogin ? "Sign up here" : "Sign in here"}
              </button>
            </div>

            {/* Quick Demo Access Options */}
            <div className="mt-8 pt-6 border-t border-slate-800/80">
              <span className="text-[10px] font-semibold text-muted-text tracking-wider uppercase block text-center mb-3">
                Quick Demo Access
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleQuickLogin("student")}
                  disabled={loading}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/30 hover:bg-slate-900/60 text-xs font-semibold cursor-pointer text-indigo-400 transition-all hover:scale-[1.02]"
                >
                  <Sparkles size={12} />
                  <span>Student View</span>
                </button>
                <button
                  onClick={() => handleQuickLogin("admin")}
                  disabled={loading}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/30 hover:bg-slate-900/60 text-xs font-semibold cursor-pointer text-emerald-400 transition-all hover:scale-[1.02]"
                >
                  <User size={12} />
                  <span>Faculty Admin</span>
                </button>
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </div>
  );
}

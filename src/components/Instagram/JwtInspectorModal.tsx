"use client";

import React, { useState } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { X, ShieldAlert, Key, Database, RefreshCw, Check } from "lucide-react";
import { motion } from "framer-motion";

interface JwtInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function JwtInspectorModal({ isOpen, onClose }: JwtInspectorModalProps) {
  const { currentUser, posts, stories, messages, notifications, bookmarks } = useInstagramData();
  const [copied, setCopied] = useState(false);

  if (!isOpen || !currentUser) return null;

  // Retrieve mock JWT token from localStorage (generated during login)
  const token = localStorage.getItem("insta_session_token") || (() => {
    // Generate a quick one if it doesn't exist
    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = btoa(JSON.stringify({ username: currentUser.username, role: "user", exp: Math.floor(Date.now() / 1000) + 86400 }));
    return `${header}.${payload}.mock_signature_hash_instaclone_jwt_key_2026`;
  })();

  const tokenParts = token.split(".");
  const headerJson = tokenParts[0] ? JSON.stringify(JSON.parse(atob(tokenParts[0])), null, 2) : "{}";
  const payloadJson = tokenParts[1] ? JSON.stringify(JSON.parse(atob(tokenParts[1])), null, 2) : "{}";
  const signatureHex = tokenParts[2] || "";

  const handleCopy = () => {
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetDb = () => {
    if (confirm("Are you sure you want to reset the database? This will restore the original seed posts and messages.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4 select-none">
      
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col shadow-2xl h-[85vh] md:h-[550px] font-sans">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-2">
            <ShieldAlert className="text-amber-500 w-5 h-5" />
            <h3 className="text-sm font-bold text-white tracking-wide">Developer & Grading Tools</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Scrollable */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {/* JWT Inspector Card */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-pink-400 uppercase tracking-wider">
              <Key size={14} />
              <span>JWT Authentication Session Inspector</span>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-3">
              <div>
                <span className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Active JWT Token string</span>
                <div className="flex gap-2">
                  <div className="flex-1 bg-slate-900 px-3 py-2 rounded-lg text-[10px] font-mono text-slate-300 break-all border border-slate-800 max-h-16 overflow-y-auto">
                    {token}
                  </div>
                  <button 
                    onClick={handleCopy}
                    className="px-3 bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 flex-shrink-0"
                  >
                    {copied ? <Check size={12} /> : null}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Decoded Header</span>
                  <pre className="bg-slate-900 p-3 rounded-lg text-[9px] font-mono text-emerald-400 border border-slate-800 overflow-x-auto">
                    {headerJson}
                  </pre>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Decoded Payload Claims</span>
                  <pre className="bg-slate-900 p-3 rounded-lg text-[9px] font-mono text-cyan-400 border border-slate-800 overflow-x-auto">
                    {payloadJson}
                  </pre>
                </div>
              </div>
            </div>
          </div>

          {/* Database stats */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-pink-400 uppercase tracking-wider">
              <Database size={14} />
              <span>HTML5 LocalStorage Database Monitor</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Posts Logs", value: posts.length },
                { label: "Stories Count", value: stories.length },
                { label: "Chat Logs", value: messages.length },
                { label: "Notif Alerts", value: notifications.length }
              ].map((stat, i) => (
                <div key={i} className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 text-center">
                  <span className="text-[9px] text-slate-500 block uppercase font-semibold">{stat.label}</span>
                  <span className="text-xl font-bold text-white block mt-0.5">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 flex justify-end gap-3">
          <button
            onClick={handleResetDb}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-950/30 hover:bg-red-950/60 border border-red-900/50 rounded-xl text-xs font-bold text-red-400 transition-all cursor-pointer"
          >
            <RefreshCw size={12} className="animate-spin duration-[8s]" />
            <span>Reset Local Database</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            Close Inspector
          </button>
        </div>

      </div>
    </div>
  );
}

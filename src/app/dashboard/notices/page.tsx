"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { Megaphone, Search, Pin, Trash2, Plus, X, AlertCircle, Sparkles, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { NoticeItem } from "@/utils/mockData";

const CATEGORIES = ["all", "academic", "events", "exams", "placement", "general"] as const;

export default function NoticeBoardPage() {
  const { user } = useAuth();
  const { notices, addNotice, deleteNotice, togglePinNotice } = useAppData();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<typeof CATEGORIES[number]>("all");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<Exclude<typeof CATEGORIES[number], "all">>("general");
  
  const [error, setError] = useState("");

  if (!user) return null;

  const isAdmin = user.role === "admin";

  const handlePostNotice = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !content.trim()) {
      setError("Please write down a notice title and content description.");
      return;
    }

    addNotice(
      {
        title: title.trim(),
        content: content.trim(),
        category,
      },
      user.profile.name
    );

    setTitle("");
    setContent("");
    setCategory("general");
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, noticeTitle: string) => {
    if (confirm(`Remove announcement: "${noticeTitle}"?`)) {
      deleteNotice(id);
    }
  };

  // Filter notices
  const filteredNotices = notices.filter((notice) => {
    const categoryMatch = selectedCategory === "all" || notice.category === selectedCategory;
    const searchMatch =
      notice.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notice.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notice.author.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  });

  // Sort pinned first, then by date descending
  const sortedNotices = [...filteredNotices].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  return (
    <div className="space-y-6 pb-10">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-heading font-extrabold tracking-tight">Notice Board</h2>
          <p className="text-xs text-muted-text">Stay updated with official college announcements and events</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-emerald-600/20 cursor-pointer active:scale-[0.98] self-start sm:self-auto"
          >
            <Plus size={16} />
            <span>Create Announcement</span>
          </button>
        )}
      </div>

      {/* Search & Categories */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between pb-2 border-b border-border">
        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <Search size={16} className="absolute left-3.5 top-3 text-muted-text" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notices, faculty..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-xs font-semibold"
          />
        </div>

        {/* Categories */}
        <div className="flex overflow-x-auto gap-1 bg-muted-bg p-1 rounded-xl w-full md:w-auto -mx-4 px-4 md:mx-0 md:px-0 scrollbar-none select-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold capitalize transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? "bg-card text-foreground shadow"
                  : "text-muted-text hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Notices Stream */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {sortedNotices.length > 0 ? (
            sortedNotices.map((notice) => (
              <motion.div
                key={notice.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.2 }}
                className={`p-5 rounded-2xl border transition-all relative ${
                  notice.pinned
                    ? "bg-primary/5 dark:bg-primary/10 border-primary/20"
                    : "bg-card border-border hover:border-indigo-500/20"
                }`}
              >
                {/* Admin controls */}
                <div className="absolute right-5 top-5 flex items-center gap-2">
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => togglePinNotice(notice.id)}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                          notice.pinned
                            ? "bg-primary/10 text-primary border-primary/20"
                            : "bg-muted-bg border-border text-muted-text hover:text-foreground"
                        }`}
                        title={notice.pinned ? "Unpin notice" : "Pin notice"}
                      >
                        <Pin size={12} className={notice.pinned ? "fill-primary" : ""} />
                      </button>
                      <button
                        onClick={() => handleDelete(notice.id, notice.title)}
                        className="p-1.5 rounded-lg bg-muted-bg border border-border text-muted-text hover:text-red-500 transition-colors cursor-pointer"
                        title="Delete notice"
                      >
                        <Trash2 size={12} />
                      </button>
                    </>
                  )}
                  {!isAdmin && notice.pinned && (
                    <span className="flex items-center gap-1 text-[10px] text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full">
                      <Pin size={10} className="fill-primary" />
                      <span>Pinned</span>
                    </span>
                  )}
                </div>

                {/* Content header */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                    {notice.category}
                  </span>
                  <span className="text-[10px] text-muted-text">•</span>
                  <span className="text-[10px] text-muted-text">
                    {new Date(notice.date).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>

                {/* Content Body */}
                <h3 className="font-heading font-extrabold text-base text-foreground mt-3 mr-20">{notice.title}</h3>
                <p className="text-xs text-muted-text leading-relaxed mt-2 whitespace-pre-line max-w-3xl">
                  {notice.content}
                </p>

                {/* Footer author */}
                <div className="mt-4 pt-3 border-t border-border/50 flex items-center gap-2 text-[10px] text-muted-text font-semibold">
                  <User size={12} className="opacity-70" />
                  <span>Posted by: {notice.author}</span>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-16 bg-card border border-border border-dashed rounded-3xl">
              <Megaphone className="mx-auto text-muted-text/50 mb-3" size={32} />
              <p className="text-sm font-semibold text-muted-text">No announcements match search parameters</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Post Notice Dialog */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-[10%] max-w-lg mx-auto bg-card border border-border rounded-3xl p-6 shadow-2xl z-50 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-border">
                <h3 className="font-heading font-extrabold text-lg flex items-center gap-2">
                  <Sparkles className="text-indigo-500 w-4 h-4" />
                  Publish Notice
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg bg-muted-bg text-muted-text hover:text-foreground cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handlePostNotice} className="space-y-4">
                {/* Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Announcement Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Schedule of Make-up Exams"
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm"
                    required
                  />
                </div>

                {/* Category selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Announcement Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm capitalize"
                  >
                    {CATEGORIES.filter((c) => c !== "all").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Content description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-text">Notice Description / Content</label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write detailed announcements with schedules, instructions, guidelines, etc."
                    className="w-full px-4 py-2.5 rounded-xl bg-muted-bg border border-border focus:border-primary focus:outline-none text-sm h-36 resize-none"
                    required
                  />
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 justify-end pt-4 border-t border-border mt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-border hover:bg-muted-bg text-sm font-semibold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all cursor-pointer"
                  >
                    Publish Board
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

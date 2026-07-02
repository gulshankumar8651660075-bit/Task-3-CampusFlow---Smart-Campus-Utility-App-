"use client";

import React, { useState } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { Heart, MessageCircle, Bookmark, Send, MoreHorizontal, Smile, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function FeedTab() {
  const {
    currentUser,
    posts,
    stories,
    users,
    likePost,
    commentPost,
    likeComment,
    toggleBookmark,
    bookmarks,
    addStory,
    openStoryViewer
  } = useInstagramData();

  // Local Verified Badge SVG component
  const VerifiedBadge = () => (
    <svg className="w-3.5 h-3.5 text-sky-500 inline-block ml-0.5 flex-shrink-0 align-middle" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
    </svg>
  );

  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [inlineComments, setInlineComments] = useState<{ [postId: string]: string }>({});

  // Heart burst animation overlay for double click
  const [doubleClickHearts, setDoubleClickHearts] = useState<{ [postId: string]: boolean }>({});

  if (!currentUser) return null;

  // Group stories by user
  const uniqueStoryUsers = Array.from(new Set(stories.map(s => s.username)));

  const handleImageDoubleClick = (postId: string) => {
    // Check if liked already, if not, like it
    const post = posts.find(p => p.id === postId);
    if (post && !post.likes.includes(currentUser.username)) {
      likePost(postId);
    }
    
    // Heart burst animation
    setDoubleClickHearts(prev => ({ ...prev, [postId]: true }));
    setTimeout(() => {
      setDoubleClickHearts(prev => ({ ...prev, [postId]: false }));
    }, 800);
  };

  const handleAddStoryClick = () => {
    const storyUrl = prompt("Enter Image URL for your story (or leave empty for a colorful abstract story):");
    addStory(storyUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80");
  };

  const handlePostInlineComment = (postId: string) => {
    const text = inlineComments[postId];
    if (!text || !text.trim()) return;
    commentPost(postId, text);
    setInlineComments(prev => ({ ...prev, [postId]: "" }));
  };

  const handleOpenCommentsModal = (postId: string) => {
    setActiveCommentsPostId(postId);
    setCommentText("");
  };

  const handleModalCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommentsPostId || !commentText.trim()) return;
    commentPost(activeCommentsPostId, commentText);
    setCommentText("");
  };

  const activeCommentsPost = posts.find(p => p.id === activeCommentsPostId);

  return (
    <div className="max-w-2xl mx-auto py-6 px-4 md:px-0 pb-20 select-none">
      
      {/* 1. Stories List */}
      <div className="flex gap-4 p-4 mb-6 overflow-x-auto bg-slate-950/20 border border-slate-900 rounded-2xl scrollbar-none">
        
        {/* Your Story Addition Circle */}
        <div className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer" onClick={handleAddStoryClick}>
          <div className="relative w-16 h-16 rounded-full p-0.5 border-2 border-dashed border-slate-700 flex items-center justify-center bg-slate-900 group">
            <img 
              src={currentUser.avatar} 
              alt="My Avatar" 
              className="w-[56px] h-[56px] rounded-full object-cover group-hover:scale-95 transition-transform" 
            />
            <div className="absolute bottom-0 right-0 bg-pink-600 rounded-full p-1 border-2 border-black text-white">
              <Plus size={10} className="stroke-[3]" />
            </div>
          </div>
          <span className="text-[10px] font-medium text-slate-400">Your Story</span>
        </div>

        {/* Other active stories */}
        {uniqueStoryUsers.map((username) => {
          const userObj = users.find(u => u.username === username);
          const userStoriesObj = stories.filter(s => s.username === username);
          const allViewed = userStoriesObj.every(s => s.viewedBy.includes(currentUser.username));

          return (
            <div 
              key={username} 
              onClick={() => openStoryViewer(username)}
              className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer"
            >
              <div 
                className={`w-16 h-16 rounded-full p-[3px] flex items-center justify-center bg-black ${
                  allViewed 
                    ? "ring-2 ring-slate-800" 
                    : "bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]"
                }`}
              >
                <img 
                  src={userObj?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`} 
                  alt={username} 
                  className="w-full h-full rounded-full object-cover border-2 border-black bg-slate-900" 
                />
              </div>
              <span className="text-[10px] font-medium text-slate-300 max-w-[64px] truncate">{username}</span>
            </div>
          );
        })}
      </div>

      {/* 2. Posts Feed */}
      <div className="space-y-6">
        {posts.map((post) => {
          const postUser = users.find(u => u.username === post.username) || {
            username: post.username,
            name: post.username,
            email: "",
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.username}`,
            bio: "",
            followers: [],
            following: [],
            verified: false
          };
          const isLiked = post.likes.includes(currentUser.username);
          const isSaved = bookmarks.includes(post.id);

          return (
            <article key={post.id} className="bg-slate-950/20 border border-slate-900 rounded-2xl overflow-hidden">
              
              {/* Post Header */}
              <div className="flex items-center justify-between p-4 border-b border-slate-900/60">
                <div className="flex items-center gap-3">
                  <img 
                    src={postUser.avatar} 
                    alt={post.username} 
                    className="w-9 h-9 rounded-full object-cover border border-slate-800" 
                  />
                  <div>
                    <div className="flex items-center gap-1">
                      <h4 className="text-xs font-bold text-white font-sans">{post.username}</h4>
                      {postUser.verified && <VerifiedBadge />}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      {post.location && <p className="text-[10px] text-slate-500 font-sans">{post.location}</p>}
                      {post.music && (
                        <div className="flex items-center gap-1 text-[9px] text-pink-400 font-semibold font-sans">
                          <span>•</span>
                          <span>🎵 {post.music}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <button className="text-slate-500 hover:text-slate-300 cursor-pointer">
                  <MoreHorizontal size={16} />
                </button>
              </div>

              {/* Post Image (Double click triggers heart overlay) */}
              <div 
                className="relative bg-slate-950 flex items-center justify-center overflow-hidden aspect-square cursor-pointer"
                onDoubleClick={() => handleImageDoubleClick(post.id)}
              >
                <img 
                  src={post.imageUrl} 
                  alt="Post content" 
                  className={`w-full h-full object-cover transition-all duration-200 ${post.filter}`}
                />

                {/* Double click heart explosion animation */}
                <AnimatePresence>
                  {doubleClickHearts[post.id] && (
                    <motion.div 
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: [0, 1.2, 1], opacity: [0, 1, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    >
                      <Heart size={80} className="text-pink-600 fill-pink-600 drop-shadow-lg" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Post Actions Row */}
              <div className="p-4 pb-2 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => likePost(post.id)}
                    className="hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                  >
                    <Heart 
                      size={22} 
                      className={isLiked ? "text-pink-600 fill-pink-600" : "text-slate-300"} 
                    />
                  </button>
                  <button 
                    onClick={() => handleOpenCommentsModal(post.id)}
                    className="hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                  >
                    <MessageCircle size={22} className="text-slate-300" />
                  </button>
                  <button className="hover:scale-110 active:scale-90 transition-transform cursor-pointer">
                    <Send size={20} className="text-slate-300" />
                  </button>
                </div>
                <button 
                  onClick={() => toggleBookmark(post.id)}
                  className="hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                >
                  <Bookmark 
                    size={22} 
                    className={isSaved ? "text-amber-500 fill-amber-500" : "text-slate-300"} 
                  />
                </button>
              </div>

              {/* Post Metadata details */}
              <div className="px-4 pb-4 space-y-1.5 font-sans">
                {/* Likes count */}
                <span className="text-xs font-bold text-white block">
                  {post.likes.length.toLocaleString()} likes
                </span>

                {/* Caption info */}
                <p className="text-xs text-slate-300 leading-relaxed">
                  <span className="font-bold text-white mr-1.5">{post.username}</span>
                  {post.caption}
                </p>

                {/* Comments Summary */}
                {post.comments.length > 0 ? (
                  <div className="space-y-1 pt-1">
                    <button 
                      onClick={() => handleOpenCommentsModal(post.id)}
                      className="text-[10px] text-slate-500 font-semibold cursor-pointer block hover:underline"
                    >
                      View all {post.comments.length} comments
                    </button>
                    {post.comments.slice(-2).map((comment) => (
                      <p key={comment.id} className="text-[11px] text-slate-300">
                        <span className="font-bold text-white mr-1.5">{comment.username}</span>
                        {comment.text}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-500 italic pt-1">No comments yet. Be the first to comment!</p>
                )}

                {/* Date */}
                <span className="text-[9px] text-slate-600 block uppercase pt-1">
                  {new Date(post.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>

                {/* Inline Comment Bar */}
                <div className="flex items-center gap-2 border-t border-slate-900 pt-3 mt-2">
                  <Smile size={16} className="text-slate-500 cursor-pointer hover:text-slate-300" />
                  <input
                    type="text"
                    value={inlineComments[post.id] || ""}
                    onChange={(e) => setInlineComments(prev => ({ ...prev, [post.id]: e.target.value }))}
                    onKeyDown={(e) => e.key === "Enter" && handlePostInlineComment(post.id)}
                    placeholder="Add a comment..."
                    className="flex-1 bg-transparent text-xs text-white focus:outline-none placeholder:text-slate-600"
                  />
                  <button 
                    onClick={() => handlePostInlineComment(post.id)}
                    disabled={!inlineComments[post.id]?.trim()}
                    className="text-pink-500 font-bold text-xs hover:text-pink-400 disabled:opacity-30 transition-opacity cursor-pointer"
                  >
                    Post
                  </button>
                </div>
              </div>

            </article>
          );
        })}
      </div>

      {/* 3. Detailed Comments overlay modal panel */}
      <AnimatePresence>
        {activeCommentsPostId && activeCommentsPost && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center select-none">
            
            {/* Modal Backdrop click closer */}
            <div className="absolute inset-0" onClick={() => setActiveCommentsPostId(null)} />

            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="relative w-full max-w-lg bg-slate-900 border-t border-slate-800 rounded-t-2xl flex flex-col h-[70vh] z-10"
            >
              {/* Modal Drag handle */}
              <div className="w-full flex justify-center py-3">
                <div className="w-12 h-1.5 bg-slate-800 rounded-full cursor-pointer" onClick={() => setActiveCommentsPostId(null)} />
              </div>

              {/* Modal Header */}
              <div className="px-5 pb-3 border-b border-slate-800/80 flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Comments</h3>
                <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded-full text-slate-400">
                  {activeCommentsPost.comments.length} comments
                </span>
              </div>

              {/* Comments Scroller */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {activeCommentsPost.comments.length > 0 ? (
                  activeCommentsPost.comments.map((comment) => {
                    const commenter = users.find(u => u.username === comment.username) || {
                      username: comment.username,
                      name: comment.username,
                      email: "",
                      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.username}`,
                      bio: "",
                      followers: [],
                      following: [],
                      verified: false
                    };

                    return (
                      <div key={comment.id} className="flex justify-between items-start gap-3">
                        <div className="flex gap-3">
                          <img 
                            src={commenter.avatar} 
                            alt={comment.username} 
                            className="w-7 h-7 rounded-full object-cover border border-slate-800 flex-shrink-0" 
                          />
                          <div className="space-y-0.5">
                            <p className="text-xs text-slate-300">
                              <span className="font-bold text-white mr-1.5 inline-flex items-center gap-0.5">
                                {comment.username}
                                {commenter.verified && <VerifiedBadge />}
                              </span>
                              {comment.text}
                            </p>
                            <div className="flex items-center gap-3 text-[9px] text-slate-500">
                              <span>{new Date(comment.timestamp).toLocaleDateString()}</span>
                              {comment.likes && comment.likes.length > 0 && (
                                <span className="font-bold text-pink-500">{comment.likes.length} likes</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Comment Like Button */}
                        <button 
                          onClick={() => likeComment(activeCommentsPost.id, comment.id)}
                          className="text-slate-600 hover:text-pink-600 transition-colors p-1.5 cursor-pointer"
                        >
                          <Heart 
                            size={12} 
                            className={comment.likes?.includes(currentUser.username) ? "text-pink-600 fill-pink-600" : ""} 
                          />
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-1.5">
                    <MessageCircle size={32} className="stroke-[1.5] text-slate-600" />
                    <p className="text-xs">No comments here yet</p>
                    <p className="text-[10px] text-slate-600">Start the conversation below!</p>
                  </div>
                )}
              </div>

              {/* Comment Input Composer */}
              <form onSubmit={handleModalCommentSubmit} className="p-4 border-t border-slate-800 bg-slate-900/60 flex items-center gap-2">
                <Smile size={18} className="text-slate-500 cursor-pointer hover:text-slate-300" />
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500 placeholder:text-slate-600"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="px-4 py-2 bg-pink-600 hover:bg-pink-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Send
                </button>
              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

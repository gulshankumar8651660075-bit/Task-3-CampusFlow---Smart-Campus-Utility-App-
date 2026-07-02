"use client";

import React, { useEffect } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { Heart, MessageCircle, UserPlus, Check } from "lucide-react";

export default function NotificationsTab() {
  const { notifications, markNotificationsAsRead, users } = useInstagramData();

  // Mark all notifications as read when opening this tab
  useEffect(() => {
    markNotificationsAsRead();
  }, []);

  return (
    <div className="max-w-md mx-auto py-6 px-4 pb-20 select-none font-sans">
      
      <div className="flex items-center justify-between border-b border-slate-900 pb-4 mb-6">
        <h3 className="text-sm font-bold text-white tracking-wide">Notifications</h3>
        <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1">
          <Check size={12} className="text-pink-500" />
          <span>All caught up</span>
        </span>
      </div>

      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map((notif) => {
            const sender = users.find(u => u.username === notif.fromUser) || {
              avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${notif.fromUser}`
            };

            return (
              <div 
                key={notif.id} 
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                  notif.unread 
                    ? "bg-pink-600/5 border-pink-500/20" 
                    : "bg-slate-950/20 border-slate-900/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Sender Avatar */}
                  <img 
                    src={sender.avatar} 
                    alt={notif.fromUser} 
                    className="w-9 h-9 rounded-full object-cover border border-slate-800" 
                  />
                  <div>
                    <p className="text-xs text-slate-300">
                      <span className="font-bold text-white mr-1">{notif.fromUser}</span>
                      {notif.text}
                    </p>
                    <span className="text-[9px] text-slate-500 block pt-0.5">
                      {new Date(notif.timestamp).toLocaleDateString(undefined, { 
                        month: "short", 
                        day: "numeric", 
                        hour: "2-digit", 
                        minute: "2-digit" 
                      })}
                    </span>
                  </div>
                </div>

                {/* Right side helper thumbnail / icon indicator */}
                <div>
                  {notif.type === "like" && (
                    notif.postImage ? (
                      <img src={notif.postImage} className="w-8 h-8 rounded-lg object-cover border border-slate-800" />
                    ) : (
                      <Heart size={14} className="text-pink-500 fill-pink-500" />
                    )
                  )}

                  {notif.type === "comment" && (
                    notif.postImage ? (
                      <img src={notif.postImage} className="w-8 h-8 rounded-lg object-cover border border-slate-800" />
                    ) : (
                      <MessageCircle size={14} className="text-indigo-400" />
                    )
                  )}

                  {notif.type === "follow" && (
                    <UserPlus size={14} className="text-emerald-400" />
                  )}
                </div>

              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-500 py-16 gap-2">
            <div className="w-12 h-12 rounded-full border border-dashed border-slate-800 flex items-center justify-center">
              <Heart size={20} className="text-slate-600" />
            </div>
            <h4 className="text-xs font-bold text-white mt-1">No Activity Yet</h4>
            <p className="text-[10px] text-slate-600 text-center max-w-[200px]">
              When people like or comment on your posts, you'll see them here.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}

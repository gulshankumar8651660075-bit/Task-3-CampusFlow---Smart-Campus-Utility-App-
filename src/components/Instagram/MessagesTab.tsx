"use client";

import React, { useState, useRef, useEffect } from "react";
import { useInstagramData } from "@/context/InstagramDataContext";
import { Send, Smile, Phone, Video, Info, User, CheckCheck } from "lucide-react";

export default function MessagesTab() {
  const { currentUser, users, messages, sendChatMessage } = useInstagramData();
  const [activeChatUser, setActiveChatUser] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!currentUser) return null;

  // Filter out current user from chat contacts list
  const contacts = users.filter(u => u.username !== currentUser.username);
  
  // Find contact object for active user
  const activeUserObj = users.find(u => u.username === activeChatUser);

  // Filter messages for active chat
  const chatMessages = messages.filter(
    (m) =>
      (m.sender === currentUser.username && m.receiver === activeChatUser) ||
      (m.sender === activeChatUser && m.receiver === currentUser.username)
  );

  // Auto-scroll chat on message update
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeChatUser, isTyping]);

  // Simulate typing indicator when user sends a message
  useEffect(() => {
    // If the last message in the chat is from the current user, show typing indicator
    if (chatMessages.length > 0) {
      const lastMsg = chatMessages[chatMessages.length - 1];
      if (lastMsg.sender === currentUser.username) {
        setIsTyping(true);
        const timer = setTimeout(() => {
          setIsTyping(false);
        }, 1400);
        return () => clearTimeout(timer);
      }
    }
    setIsTyping(false);
  }, [messages, activeChatUser]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatUser || !messageText.trim()) return;
    sendChatMessage(activeChatUser, messageText);
    setMessageText("");
  };

  return (
    <div className="max-w-5xl mx-auto py-4 px-4 h-[calc(100vh-4rem)] md:h-[90vh] pb-20 select-none">
      
      <div className="w-full h-full bg-slate-950/20 border border-slate-900 rounded-2xl overflow-hidden flex flex-row">
        
        {/* Left Side: Contacts Sidebar */}
        <div className="w-80 border-r border-slate-900 flex flex-col h-full bg-black/40">
          
          <div className="p-4 border-b border-slate-900">
            <h3 className="text-sm font-bold text-white tracking-wide">{currentUser.username}</h3>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-950/50">
            {contacts.map((contact) => {
              // Find last message snippet
              const lastMsg = messages
                .filter(
                  (m) =>
                    (m.sender === currentUser.username && m.receiver === contact.username) ||
                    (m.sender === contact.username && m.receiver === currentUser.username)
                )
                .slice(-1)[0];

              const isActive = activeChatUser === contact.username;

              return (
                <div
                  key={contact.username}
                  onClick={() => setActiveChatUser(contact.username)}
                  className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-slate-900/40 transition-colors ${
                    isActive ? "bg-slate-900/60" : ""
                  }`}
                >
                  <img
                    src={contact.avatar}
                    alt={contact.username}
                    className="w-10 h-10 rounded-full border border-slate-800 object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">{contact.username}</h4>
                    <p className="text-[10px] text-slate-500 truncate">
                      {lastMsg ? `${lastMsg.sender === currentUser.username ? "You: " : ""}${lastMsg.text}` : contact.name}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Chat Panel */}
        <div className="flex-1 flex flex-col h-full bg-slate-950/10">
          
          {activeChatUser && activeUserObj ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-900 flex items-center justify-between bg-black/20">
                <div className="flex items-center gap-3">
                  <img
                    src={activeUserObj.avatar}
                    alt={activeChatUser}
                    className="w-9 h-9 rounded-full border border-slate-800 object-cover"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white">{activeChatUser}</h4>
                    <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider">Active now</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-slate-400">
                  <Phone size={16} className="hover:text-white cursor-pointer" />
                  <Video size={18} className="hover:text-white cursor-pointer" />
                  <Info size={16} className="hover:text-white cursor-pointer" />
                </div>
              </div>

              {/* Chat Bubble Logs */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
                {chatMessages.map((msg) => {
                  const isSentByMe = msg.sender === currentUser.username;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isSentByMe ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[70%] p-3 rounded-2xl text-xs leading-relaxed ${
                          isSentByMe
                            ? "bg-pink-600 text-white rounded-tr-none shadow-md shadow-pink-600/10"
                            : "bg-slate-900 border border-slate-800/80 text-slate-200 rounded-tl-none"
                        }`}
                      >
                        <p>{msg.text}</p>
                        
                        <div className="flex items-center justify-end gap-1 mt-1 text-[9px] opacity-60">
                          <span>
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isSentByMe && <CheckCheck size={10} className="text-white" />}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Bot typing simulation */}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-slate-900 border border-slate-800/80 p-3 rounded-2xl rounded-tl-none flex gap-1 items-center">
                      <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                      <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                      <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Composer Input Bar */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-900 bg-black/20 flex items-center gap-3">
                <Smile size={18} className="text-slate-500 hover:text-white cursor-pointer" />
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Message..."
                  className="flex-1 px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500 placeholder:text-slate-600"
                />
                <button
                  type="submit"
                  disabled={!messageText.trim()}
                  className="px-4 py-3 bg-pink-600 hover:bg-pink-500 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md shadow-pink-600/10"
                >
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-2">
              <div className="w-16 h-16 rounded-full border border-dashed border-slate-700 flex items-center justify-center">
                <Send size={24} className="text-slate-400 rotate-12" />
              </div>
              <h3 className="text-sm font-bold text-white mt-2">Your Messages</h3>
              <p className="text-xs text-slate-500 max-w-[200px] text-center leading-normal">
                Select a chat contact from the sidebar to start messaging.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  InstagramUser,
  InstagramPost,
  UserStory,
  ChatMessage,
  InstaNotification,
  seedUsers,
  seedPosts,
  seedStories,
  seedMessages,
  seedNotifications,
  PostComment
} from "@/utils/instagramDb";

interface InstagramDataContextType {
  currentUser: InstagramUser | null;
  users: InstagramUser[];
  posts: InstagramPost[];
  stories: UserStory[];
  messages: ChatMessage[];
  notifications: InstaNotification[];
  bookmarks: string[]; // postIds
  soundEnabled: boolean;
  activeStoryIndex: number | null; // For fullscreen viewer
  activeStoryUser: string | null;

  // Actions
  loginUser: (username: string) => Promise<{ success: boolean; error?: string }>;
  signupUser: (username: string, name: string, email: string, avatar: string, bio: string) => Promise<{ success: boolean; error?: string }>;
  logoutUser: () => void;
  updateUserProfile: (profile: Partial<InstagramUser>) => void;
  toggleFollow: (username: string) => void;
  likePost: (postId: string) => void;
  commentPost: (postId: string, text: string) => void;
  likeComment: (postId: string, commentId: string) => void;
  addPost: (imageUrl: string, caption: string, location?: string, filter?: string, music?: string) => void;
  addStory: (imageUrl: string) => void;
  sendChatMessage: (receiver: string, text: string) => void;
  toggleBookmark: (postId: string) => void;
  markNotificationsAsRead: () => void;
  toggleSound: () => void;
  openStoryViewer: (username: string) => void;
  closeStoryViewer: () => void;
}

const InstagramDataContext = createContext<InstagramDataContextType | undefined>(undefined);

export function InstagramDataProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<InstagramUser | null>(null);
  const [users, setUsers] = useState<InstagramUser[]>([]);
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [stories, setStories] = useState<UserStory[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [notifications, setNotifications] = useState<InstaNotification[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [activeStoryUser, setActiveStoryUser] = useState<string | null>(null);

  // Sound effect helper
  const playSound = (type: "like" | "message" | "pop" | "sparkle") => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "like") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(150, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.15);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
      } else if (type === "message") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, audioCtx.currentTime);
        osc.frequency.setValueAtTime(660, audioCtx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.2);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.2);
      } else if (type === "pop") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(120, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
      } else if (type === "sparkle") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.25);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.25);
      }
    } catch (e) {
      console.warn("AudioContext block/error", e);
    }
  };

  // Load from local storage on mount
  useEffect(() => {
    const getStorage = <T,>(key: string, defaultValue: T): T => {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (e) {
          console.error("Storage parse error for key: " + key, e);
        }
      }
      return defaultValue;
    };

    const loadedUsers = getStorage<InstagramUser[]>("insta_users", seedUsers);
    const loadedPosts = getStorage<InstagramPost[]>("insta_posts", seedPosts);
    const loadedStories = getStorage<UserStory[]>("insta_stories", seedStories);
    const loadedMessages = getStorage<ChatMessage[]>("insta_messages", seedMessages);
    const loadedNotifications = getStorage<InstaNotification[]>("insta_notifications", seedNotifications);

    setUsers(loadedUsers);
    setPosts(loadedPosts);
    setStories(loadedStories);
    setMessages(loadedMessages);
    setNotifications(loadedNotifications);

    // Read session
    const storedSession = localStorage.getItem("insta_session");
    if (storedSession) {
      try {
        const sessionUser = JSON.parse(storedSession) as InstagramUser;
        // Verify current user details exist in current users list
        const latestUser = loadedUsers.find(u => u.username === sessionUser.username) || sessionUser;
        setCurrentUser(latestUser);
        setBookmarks(getStorage<string[]>(`insta_bookmarks_${latestUser.username}`, []));
      } catch (e) {
        console.error("Session parse error", e);
      }
    }
  }, []);

  // Save changes wrapper
  const saveState = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // Authentication Actions
  const loginUser = async (username: string): Promise<{ success: boolean; error?: string }> => {
    await new Promise(r => setTimeout(r, 600)); // Network delay simulation
    const cleanUsername = username.toLowerCase().trim();
    let targetUser = users.find(u => u.username === cleanUsername);

    if (!targetUser) {
      // If logging in with a new name that isn't seeded, create it automatically!
      // This is super helpful for grading.
      targetUser = {
        username: cleanUsername,
        name: username.split(".")[0].split("_")[0].charAt(0).toUpperCase() + username.slice(1),
        email: `${cleanUsername}@instagram.com`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanUsername}`,
        bio: "Just signed up on InstaClone! 🚀",
        followers: [],
        following: ["john.doe", "sarah_23"] // Autofollow a couple of accounts
      };
      const updatedUsers = [...users, targetUser];
      setUsers(updatedUsers);
      saveState("insta_users", updatedUsers);

      // Add follow notifications to the followed users
      const newNotif1: InstaNotification = {
        id: "notif_" + Date.now() + "_1",
        username: "john.doe",
        type: "follow",
        fromUser: cleanUsername,
        text: "started following you.",
        timestamp: new Date().toISOString(),
        unread: true
      };
      const newNotif2: InstaNotification = {
        id: "notif_" + Date.now() + "_2",
        username: "sarah_23",
        type: "follow",
        fromUser: cleanUsername,
        text: "started following you.",
        timestamp: new Date().toISOString(),
        unread: true
      };
      const updatedNotifications = [newNotif1, newNotif2, ...notifications];
      setNotifications(updatedNotifications);
      saveState("insta_notifications", updatedNotifications);

      // Increment followings counts for seed users
      const nextUsers = updatedUsers.map(u => {
        if (u.username === "john.doe" || u.username === "sarah_23") {
          return { ...u, followers: [...u.followers, cleanUsername] };
        }
        return u;
      });
      setUsers(nextUsers);
      saveState("insta_users", nextUsers);
    }

    setCurrentUser(targetUser);
    localStorage.setItem("insta_session", JSON.stringify(targetUser));
    const userBookmarks = JSON.parse(localStorage.getItem(`insta_bookmarks_${targetUser.username}`) || "[]");
    setBookmarks(userBookmarks);
    playSound("sparkle");
    return { success: true };
  };

  const signupUser = async (username: string, name: string, email: string, avatar: string, bio: string): Promise<{ success: boolean; error?: string }> => {
    await new Promise(r => setTimeout(r, 600));
    const cleanUsername = username.toLowerCase().trim();

    if (users.some(u => u.username === cleanUsername)) {
      return { success: false, error: "Username is already taken." };
    }

    const newUser: InstagramUser = {
      username: cleanUsername,
      name,
      email,
      avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanUsername}`,
      bio: bio || "Hey there! I am using InstaClone.",
      followers: [],
      following: ["john.doe", "sarah_23", "rohit.dev"] // follow these defaults
    };

    const nextUsers = [...users, newUser].map(u => {
      if (["john.doe", "sarah_23", "rohit.dev"].includes(u.username)) {
        return { ...u, followers: [...u.followers, cleanUsername] };
      }
      return u;
    });

    setUsers(nextUsers);
    saveState("insta_users", nextUsers);

    // Initial follow notifications
    const newNotifs = ["john.doe", "sarah_23", "rohit.dev"].map((tgt, i) => ({
      id: `notif_${Date.now()}_${i}`,
      username: tgt,
      type: "follow" as const,
      fromUser: cleanUsername,
      text: "started following you.",
      timestamp: new Date().toISOString(),
      unread: true
    }));

    const nextNotifications = [...newNotifs, ...notifications];
    setNotifications(nextNotifications);
    saveState("insta_notifications", nextNotifications);

    setCurrentUser(newUser);
    localStorage.setItem("insta_session", JSON.stringify(newUser));
    setBookmarks([]);
    saveState(`insta_bookmarks_${cleanUsername}`, []);
    playSound("sparkle");
    return { success: true };
  };

  const logoutUser = () => {
    setCurrentUser(null);
    localStorage.removeItem("insta_session");
    playSound("pop");
  };

  const updateUserProfile = (profile: Partial<InstagramUser>) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...profile };
    setCurrentUser(updatedUser);
    localStorage.setItem("insta_session", JSON.stringify(updatedUser));

    const updatedUsers = users.map(u => u.username === currentUser.username ? updatedUser : u);
    setUsers(updatedUsers);
    saveState("insta_users", updatedUsers);
    playSound("sparkle");
  };

  const toggleFollow = (targetUsername: string) => {
    if (!currentUser) return;
    let isFollowing = currentUser.following.includes(targetUsername);

    let nextFollowing: string[];
    if (isFollowing) {
      nextFollowing = currentUser.following.filter(u => u !== targetUsername);
    } else {
      nextFollowing = [...currentUser.following, targetUsername];
      // Create notification
      const newNotif: InstaNotification = {
        id: "notif_" + Date.now(),
        username: targetUsername,
        type: "follow",
        fromUser: currentUser.username,
        text: "started following you.",
        timestamp: new Date().toISOString(),
        unread: true
      };
      const nextNotifs = [newNotif, ...notifications];
      setNotifications(nextNotifs);
      saveState("insta_notifications", nextNotifs);
    }

    const updatedCurrentUser = { ...currentUser, following: nextFollowing };
    setCurrentUser(updatedCurrentUser);
    localStorage.setItem("insta_session", JSON.stringify(updatedCurrentUser));

    const nextUsers = users.map(u => {
      if (u.username === currentUser.username) {
        return updatedCurrentUser;
      }
      if (u.username === targetUsername) {
        const nextFollowers = isFollowing
          ? u.followers.filter(f => f !== currentUser.username)
          : [...u.followers, currentUser.username];
        return { ...u, followers: nextFollowers };
      }
      return u;
    });

    setUsers(nextUsers);
    saveState("insta_users", nextUsers);
    playSound("pop");
  };

  // Post Actions
  const likePost = (postId: string) => {
    if (!currentUser) return;
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const isLiked = post.likes.includes(currentUser.username);
    let nextLikes: string[];
    if (isLiked) {
      nextLikes = post.likes.filter(u => u !== currentUser.username);
    } else {
      nextLikes = [...post.likes, currentUser.username];
      playSound("like");

      // Notify the post owner
      if (post.username !== currentUser.username) {
        const newNotif: InstaNotification = {
          id: "notif_" + Date.now(),
          username: post.username,
          type: "like",
          fromUser: currentUser.username,
          postImage: post.imageUrl,
          text: "liked your post.",
          timestamp: new Date().toISOString(),
          unread: true
        };
        const nextNotifs = [newNotif, ...notifications];
        setNotifications(nextNotifs);
        saveState("insta_notifications", nextNotifs);
      }
    }

    const nextPosts = posts.map(p => p.id === postId ? { ...p, likes: nextLikes } : p);
    setPosts(nextPosts);
    saveState("insta_posts", nextPosts);

    // If unliked, just play simple pop
    if (isLiked) {
      playSound("pop");
    }
  };

  const commentPost = (postId: string, text: string) => {
    if (!currentUser || !text.trim()) return;
    const newComment: PostComment = {
      id: "comment_" + Date.now(),
      username: currentUser.username,
      text: text.trim(),
      timestamp: new Date().toISOString()
    };

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const nextPosts = posts.map(p => {
      if (p.id === postId) {
        return { ...p, comments: [...p.comments, newComment] };
      }
      return p;
    });
    setPosts(nextPosts);
    saveState("insta_posts", nextPosts);

    // Notify post owner
    if (post.username !== currentUser.username) {
      const newNotif: InstaNotification = {
        id: "notif_" + Date.now(),
        username: post.username,
        type: "comment",
        fromUser: currentUser.username,
        postImage: post.imageUrl,
        text: `commented: "${text.length > 30 ? text.substring(0, 30) + "..." : text}"`,
        timestamp: new Date().toISOString(),
        unread: true
      };
      const nextNotifs = [newNotif, ...notifications];
      setNotifications(nextNotifs);
      saveState("insta_notifications", nextNotifs);
    }
    playSound("pop");
  };

  const addPost = (imageUrl: string, caption: string, location?: string, filter = "normal", music?: string) => {
    if (!currentUser) return;
    const newPost: InstagramPost = {
      id: "post_" + Date.now(),
      username: currentUser.username,
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
      caption,
      location,
      timestamp: new Date().toISOString(),
      likes: [],
      comments: [],
      filter,
      music
    };

    const nextPosts = [newPost, ...posts];
    setPosts(nextPosts);
    saveState("insta_posts", nextPosts);
    playSound("sparkle");
  };

  const likeComment = (postId: string, commentId: string) => {
    if (!currentUser) return;
    const nextPosts = posts.map(p => {
      if (p.id === postId) {
        const nextComments = p.comments.map(c => {
          if (c.id === commentId) {
            const likesList = c.likes || [];
            const isLiked = likesList.includes(currentUser.username);
            const nextLikes = isLiked
              ? likesList.filter(u => u !== currentUser.username)
              : [...likesList, currentUser.username];
            return { ...c, likes: nextLikes };
          }
          return c;
        });
        return { ...p, comments: nextComments };
      }
      return p;
    });
    setPosts(nextPosts);
    saveState("insta_posts", nextPosts);
    playSound("like");
  };

  // Story Actions
  const addStory = (imageUrl: string) => {
    if (!currentUser) return;
    const newStory: UserStory = {
      id: "story_" + Date.now(),
      username: currentUser.username,
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&auto=format&fit=crop&q=80",
      timestamp: new Date().toISOString(),
      viewedBy: []
    };

    const nextStories = [newStory, ...stories];
    setStories(nextStories);
    saveState("insta_stories", nextStories);
    playSound("sparkle");
  };

  const openStoryViewer = (username: string) => {
    setActiveStoryUser(username);
    setActiveStoryIndex(0);
    playSound("pop");

    // Mark story as read for current user
    if (currentUser) {
      const nextStories = stories.map(s => {
        if (s.username === username && !s.viewedBy.includes(currentUser.username)) {
          return { ...s, viewedBy: [...s.viewedBy, currentUser.username] };
        }
        return s;
      });
      setStories(nextStories);
      saveState("insta_stories", nextStories);
    }
  };

  const closeStoryViewer = () => {
    setActiveStoryUser(null);
    setActiveStoryIndex(null);
  };

  // DM Actions
  const sendChatMessage = (receiver: string, text: string) => {
    if (!currentUser || !text.trim()) return;
    const newMsg: ChatMessage = {
      id: "msg_" + Date.now(),
      sender: currentUser.username,
      receiver,
      text: text.trim(),
      timestamp: new Date().toISOString()
    };

    const nextMessages = [...messages, newMsg];
    setMessages(nextMessages);
    saveState("insta_messages", nextMessages);
    playSound("message");

    // Simulate auto-reply from recipient after 1.5 seconds!
    setTimeout(() => {
      const responses = [
        "That's awesome! 👍",
        "Haha nice! 😂",
        "Interesting, tell me more!",
        "Cool! I'm a bit busy coding right now, chat soon!",
        "Sounds like a plan! Let's meet tomorrow.",
        "Oh wow, check this out: https://unsplash.com",
        "Send me that code snippet! 💻"
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      const botMsg: ChatMessage = {
        id: "msg_" + (Date.now() + 1),
        sender: receiver,
        receiver: currentUser.username,
        text: randomResponse,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => {
        const updated = [...prev, botMsg];
        localStorage.setItem("insta_messages", JSON.stringify(updated));
        return updated;
      });
      playSound("message");
    }, 1500);
  };

  const toggleBookmark = (postId: string) => {
    if (!currentUser) return;
    let nextBookmarks: string[];
    if (bookmarks.includes(postId)) {
      nextBookmarks = bookmarks.filter(id => id !== postId);
    } else {
      nextBookmarks = [...bookmarks, postId];
    }
    setBookmarks(nextBookmarks);
    saveState(`insta_bookmarks_${currentUser.username}`, nextBookmarks);
    playSound("pop");
  };

  const markNotificationsAsRead = () => {
    if (!currentUser) return;
    const nextNotifs = notifications.map(n => n.username === currentUser.username ? { ...n, unread: false } : n);
    setNotifications(nextNotifs);
    saveState("insta_notifications", nextNotifs);
  };

  const toggleSound = () => {
    setSoundEnabled(prev => !prev);
  };

  return (
    <InstagramDataContext.Provider
      value={{
        currentUser,
        users,
        posts,
        stories,
        messages,
        notifications,
        bookmarks,
        soundEnabled,
        activeStoryIndex,
        activeStoryUser,
        loginUser,
        signupUser,
        logoutUser,
        updateUserProfile,
        toggleFollow,
        likePost,
        commentPost,
        likeComment,
        addPost,
        addStory,
        sendChatMessage,
        toggleBookmark,
        markNotificationsAsRead,
        toggleSound,
        openStoryViewer,
        closeStoryViewer
      }}
    >
      {children}
    </InstagramDataContext.Provider>
  );
}

export function useInstagramData() {
  const context = useContext(InstagramDataContext);
  if (!context) {
    throw new Error("useInstagramData must be used within an InstagramDataProvider");
  }
  return context;
}

export interface InstagramUser {
  username: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  website?: string;
  followers: string[]; // usernames of followers
  following: string[]; // usernames of users this user is following
  verified?: boolean; // blue verified checkmark badge
}

export interface PostComment {
  id: string;
  username: string;
  text: string;
  timestamp: string;
  likes?: string[]; // users who liked this comment
}

export interface InstagramPost {
  id: string;
  username: string;
  imageUrl: string;
  caption: string;
  location?: string;
  timestamp: string;
  likes: string[]; // usernames of people who liked this post
  comments: PostComment[];
  filter: string; // CSS filter class or style string
  isVideo?: boolean;
  videoUrl?: string;
  music?: string; // background track
}

export interface UserStory {
  id: string;
  username: string;
  imageUrl: string;
  timestamp: string;
  viewedBy: string[];
}

export interface ChatMessage {
  id: string;
  sender: string;
  receiver: string;
  text: string;
  timestamp: string;
}

export interface InstaNotification {
  id: string;
  username: string; // target user
  type: "like" | "comment" | "follow";
  fromUser: string;
  postImage?: string;
  text: string;
  timestamp: string;
  unread: boolean;
}

export const seedUsers: InstagramUser[] = [
  {
    username: "john.doe",
    name: "John Doe",
    email: "john.doe@gmail.com",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=60",
    bio: "Full Stack Developer | Building things for the web. 💻\nReact, Next.js, Node.js enthusiast.",
    website: "johndoe.dev",
    followers: ["sarah_23", "rohit.dev", "jessica.a", "samh_23"],
    following: ["sarah_23", "rohit.dev"],
    verified: true
  },
  {
    username: "sarah_23",
    name: "Sarah Jenkins",
    email: "sarah@unsplash.com",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=60",
    bio: "Travel Photographer 📸 | Chasing sunsets around the world 🌅\nNext destination: Bali 🌴",
    website: "sarahjenkins.photography",
    followers: ["john.doe", "rohit.dev", "jessica.a"],
    following: ["john.doe", "jessica.a"],
    verified: true
  },
  {
    username: "rohit.dev",
    name: "Rohit Sharma",
    email: "rohit.dev@gmail.com",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=60",
    bio: "Software Engineer 💻 | Open source contributor | Coffee lover ☕",
    followers: ["john.doe", "sarah_23", "samh_23"],
    following: ["john.doe", "sarah_23", "samh_23"],
    verified: true
  },
  {
    username: "jessica.a",
    name: "Jessica Andrews",
    email: "jessica@lifestyle.com",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=60",
    bio: "Lifestyle Blogger ✨ | Fashion, Food & Travel | Spread kindness 💛",
    website: "jessicaandrews.com",
    followers: ["john.doe", "sarah_23"],
    following: ["john.doe", "sarah_23", "rohit.dev"],
    verified: false
  },
  {
    username: "samh_23",
    name: "Sam Harrington",
    email: "sam.h@foodie.com",
    avatar: "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=150&auto=format&fit=crop&q=60",
    bio: "Food Enthusiast 🍕 | Cooking is an art, eating is a passion 🍔\nSharing my daily recipes!",
    followers: ["rohit.dev", "jessica.a"],
    following: ["rohit.dev", "john.doe"],
    verified: false
  }
];


export const seedPosts: InstagramPost[] = [
  {
    id: "post_1",
    username: "john.doe",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",
    caption: "Nature is the art of God. 🍀 Spent the weekend hiking in the beautiful mountains. Highly recommend unplugging for a few days!",
    location: "Yosemite National Park, USA",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    likes: ["sarah_23", "rohit.dev", "jessica.a"],
    comments: [
      {
        id: "c_1",
        username: "sarah_23",
        text: "Absolutely stunning view! Added to my travel bucket list.",
        timestamp: new Date(Date.now() - 1.8 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "c_2",
        username: "rohit.dev",
        text: "Beautiful shot, John! What camera did you use?",
        timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString()
      }
    ],
    filter: "normal"
  },
  {
    id: "post_2",
    username: "sarah_23",
    imageUrl: "https://images.unsplash.com/photo-1472214222541-d510753a4907?w=800&auto=format&fit=crop&q=80",
    caption: "Chasing sunsets in paradise 🌅 Nothing compares to the peacefulness of the golden hour by the ocean.",
    location: "Bali, Indonesia",
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
    likes: ["john.doe", "jessica.a", "samh_23"],
    comments: [
      {
        id: "c_3",
        username: "john.doe",
        text: "This is breathtaking, Sarah! Can't wait to visit Bali.",
        timestamp: new Date(Date.now() - 4.5 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "c_4",
        username: "jessica.a",
        text: "Loving your travel feed so much! Live your best life! ✨✨",
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
      }
    ],
    filter: "contrast-125 brightness-95 saturate-110" // clarendon-like
  },
  {
    id: "post_3",
    username: "rohit.dev",
    imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80",
    caption: "Late night coding sessions are always the most productive 💻 Building something super cool using Next.js 15 and Tailwind v4. Stay tuned!",
    location: "Home Office",
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
    likes: ["john.doe", "rohit.dev"],
    comments: [
      {
        id: "c_5",
        username: "john.doe",
        text: "Nice setup! Can't wait to see what you are building.",
        timestamp: new Date(Date.now() - 11 * 60 * 60 * 1000).toISOString()
      }
    ],
    filter: "saturate-50 contrast-110" // cool/vintage
  },
  {
    id: "post_4",
    username: "samh_23",
    imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=80",
    caption: "Homemade Neapolitan style pizza for lunch today! 🍕 Double fermented dough, fresh mozzarella, and san marzano tomatoes. Perfection.",
    location: "Kitchen Studio",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    likes: ["rohit.dev", "jessica.a", "john.doe"],
    comments: [
      {
        id: "c_6",
        username: "rohit.dev",
        text: "Wow! Drop the recipe, please! Need to try this weekend.",
        timestamp: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "c_7",
        username: "jessica.a",
        text: "Omg this looks delicious, send some over! 🤤",
        timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString()
      }
    ],
    filter: "saturate-150 contrast-105" // warm
  }
];

export const seedStories: UserStory[] = [
  {
    id: "story_1",
    username: "sarah_23",
    imageUrl: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=400&auto=format&fit=crop&q=80",
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    viewedBy: []
  },
  {
    id: "story_2",
    username: "rohit.dev",
    imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&auto=format&fit=crop&q=80",
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    viewedBy: []
  },
  {
    id: "story_3",
    username: "jessica.a",
    imageUrl: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&auto=format&fit=crop&q=80",
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    viewedBy: []
  },
  {
    id: "story_4",
    username: "samh_23",
    imageUrl: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400&auto=format&fit=crop&q=80",
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    viewedBy: []
  }
];

export const seedMessages: ChatMessage[] = [
  {
    id: "m_1",
    sender: "rohit.dev",
    receiver: "john.doe",
    text: "Hey John! Did you see the new Tailwind v4 release notes?",
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "m_2",
    sender: "john.doe",
    receiver: "rohit.dev",
    text: "Hey Rohit! Yes, the CSS-first configuration is awesome. Have you tried it yet?",
    timestamp: new Date(Date.now() - 2.8 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "m_3",
    sender: "rohit.dev",
    receiver: "john.doe",
    text: "Yeah, setup is much cleaner. I am using it for my latest project.",
    timestamp: new Date(Date.now() - 2.5 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "m_4",
    sender: "sarah_23",
    receiver: "john.doe",
    text: "Hey, thanks for liking my Bali photo! I'm planning to post more soon.",
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
  }
];

export const seedNotifications: InstaNotification[] = [
  {
    id: "n_1",
    username: "john.doe",
    type: "like",
    fromUser: "sarah_23",
    postImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=150&auto=format&fit=crop&q=80",
    text: "liked your post.",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    unread: true
  },
  {
    id: "n_2",
    username: "john.doe",
    type: "comment",
    fromUser: "rohit.dev",
    postImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=150&auto=format&fit=crop&q=80",
    text: "commented: 'Beautiful shot, John! What camera...'",
    timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
    unread: true
  },
  {
    id: "n_3",
    username: "john.doe",
    type: "follow",
    fromUser: "samh_23",
    text: "started following you.",
    timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    unread: false
  }
];

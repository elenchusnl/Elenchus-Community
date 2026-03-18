
export type MembershipLevel = 'none' | 'basis' | 'premium' | 'diamond';

export interface User {
  id: string;
  name: string;
  avatar: string;
  role: 'admin' | 'member';
  membershipLevel: MembershipLevel;
  email?: string;
  bio?: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  title: string;
  content: string;
  category: string;
  likes: number;
  likedBy: string[];
  comments: number;
  timestamp: any; // Firestore Timestamp
  pinned?: boolean;
  attachment?: {
    type: 'image' | 'video';
    url: string;
  };
}

export interface Track {
  id: string;
  title: string;
  duration: string; // e.g. "12:45"
  audioUrl?: string; // URL to the audio file (blob or remote)
  isCompleted: boolean;
  isLocked: boolean;
}

export interface Chapter {
  id: string;
  title: string;
  tracks: Track[];
}

export interface Audiobook {
  id: string;
  title: string;
  author: string; // The book author
  description: string;
  coverImage: string;
  progress: number; // percentage
  totalDuration: string; // e.g. "4h 30m"
  listeners: number;
  chapters: Chapter[];
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  type: 'Zoom' | 'Live' | 'Meetup';
  attendees: number;
  attendeeIds?: string[];
  isRegistered?: boolean;
}

export interface LivestreamRecording {
  id: string;
  title: string;
  date: string;
  duration: string;
  thumbnail: string;
  videoUrl?: string;
  views: number;
}

export interface LivestreamChatMessage {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: any;
}

export interface Conversation {
  id: string;
  participants: string[];
  lastMessage?: string;
  lastTimestamp: any;
  unreadCount: { [userId: string]: number };
  otherUser?: User; // Populated client-side
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: any;
  read: boolean;
}

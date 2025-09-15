export interface User {
  id: string;
  name: string;
  avatar: string;
  isAnonymous: boolean;
  status?: 'online' | 'away' | 'offline';
}

export interface Room {
  id: string;
  name: string;
  description: string;
  isPrivate: boolean;
  theme: {
    primary: string;
    secondary: string;
    accent: string;
  };
  createdAt: Date;
  memberCount: number;
  lastMessage?: {
    content: string;
    timestamp: Date;
    sender: string;
  };
}

export interface Message {
  id: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'voice';
  sender: User;
  timestamp: Date;
  roomId: string;
  mediaUrl?: string;
  reactions: {
    emoji: string;
    users: string[];
  }[];
  replyTo?: string;
}
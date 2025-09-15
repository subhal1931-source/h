import { Room, Message, User } from '../types';

export const generateMockRooms = (): Room[] => [];

const generateMockUser = (id: number): User => ({
  id: `user_${id}`,
  name: `Anonymous_${id}`,
  avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${id}`,
  isAnonymous: true,
  status: Math.random() > 0.3 ? 'online' : 'away'
});

export const generateMockMessages = (roomId: string): Message[] => {
  return [];
};
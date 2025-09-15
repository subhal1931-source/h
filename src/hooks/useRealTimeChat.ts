import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Room, Message, User } from '../types';
import { RealtimeChannel } from '@supabase/supabase-js';

export const useRealTimeChat = (currentUser: User | null) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [loading, setLoading] = useState(true);
  const [channels, setChannels] = useState<Record<string, RealtimeChannel>>({});

  // Load rooms
  const loadRooms = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedRooms: Room[] = data.map(room => ({
        id: room.id,
        name: room.name,
        description: room.description,
        isPrivate: room.is_private,
        theme: room.theme,
        createdAt: new Date(room.created_at),
        memberCount: 1, // Will be updated with real count
        lastMessage: undefined // Will be populated separately
      }));

      setRooms(formattedRooms);
    } catch (error) {
      console.error('Error loading rooms:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load messages for a room
  const loadMessages = useCallback(async (roomId: string) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const formattedMessages: Message[] = data.map(msg => ({
        id: msg.id,
        content: msg.content,
        type: msg.type,
        sender: {
          id: msg.user_id || 'anonymous',
          name: msg.user_name,
          avatar: msg.user_avatar,
          isAnonymous: true
        },
        timestamp: new Date(msg.created_at),
        roomId: msg.room_id,
        mediaUrl: msg.media_url || undefined,
        reactions: []
      }));

      setMessages(prev => ({
        ...prev,
        [roomId]: formattedMessages
      }));
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  }, []);

  // Subscribe to real-time messages for a room
  const subscribeToRoom = useCallback((roomId: string) => {
    if (channels[roomId]) return; // Already subscribed

    const channel = supabase
      .channel(`room-${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`
        },
        (payload) => {
          const newMessage: Message = {
            id: payload.new.id,
            content: payload.new.content,
            type: payload.new.type,
            sender: {
              id: payload.new.user_id || 'anonymous',
              name: payload.new.user_name,
              avatar: payload.new.user_avatar,
              isAnonymous: true
            },
            timestamp: new Date(payload.new.created_at),
            roomId: payload.new.room_id,
            mediaUrl: payload.new.media_url || undefined,
            reactions: []
          };

          setMessages(prev => ({
            ...prev,
            [roomId]: [...(prev[roomId] || []), newMessage]
          }));
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`
        },
        (payload) => {
          setMessages(prev => ({
            ...prev,
            [roomId]: (prev[roomId] || []).filter(msg => msg.id !== payload.old.id)
          }));
        }
      )
      .subscribe();

    setChannels(prev => ({
      ...prev,
      [roomId]: channel
    }));
  }, [channels]);

  // Unsubscribe from a room
  const unsubscribeFromRoom = useCallback((roomId: string) => {
    const channel = channels[roomId];
    if (channel) {
      supabase.removeChannel(channel);
      setChannels(prev => {
        const newChannels = { ...prev };
        delete newChannels[roomId];
        return newChannels;
      });
    }
  }, [channels]);

  // Create a new room
  const createRoom = useCallback(async (roomData: Omit<Room, 'id' | 'createdAt' | 'memberCount'>) => {
    if (!currentUser) return null;

    try {
      const { data, error } = await supabase
        .from('rooms')
        .insert({
          name: roomData.name,
          description: roomData.description,
          is_private: roomData.isPrivate,
          theme: roomData.theme,
          created_by: currentUser.id
        })
        .select()
        .single();

      if (error) throw error;

      const newRoom: Room = {
        id: data.id,
        name: data.name,
        description: data.description,
        isPrivate: data.is_private,
        theme: data.theme,
        createdAt: new Date(data.created_at),
        memberCount: 1
      };

      setRooms(prev => [newRoom, ...prev]);
      setMessages(prev => ({ ...prev, [newRoom.id]: [] }));
      
      return newRoom;
    } catch (error) {
      console.error('Error creating room:', error);
      return null;
    }
  }, [currentUser]);

  // Send a message
  const sendMessage = useCallback(async (
    roomId: string,
    content: string,
    type: 'text' | 'image' | 'video' | 'voice' = 'text',
    mediaUrl?: string
  ) => {
    if (!currentUser) return;

    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          content,
          type,
          media_url: mediaUrl,
          room_id: roomId,
          user_id: currentUser.id,
          user_name: currentUser.name,
          user_avatar: currentUser.avatar
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error sending message:', error);
    }
  }, [currentUser]);

  // Delete a message
  const deleteMessage = useCallback(async (messageId: string) => {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', messageId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  }, []);

  // Initialize
  useEffect(() => {
    if (currentUser) {
      loadRooms();
    }
  }, [currentUser, loadRooms]);

  // Cleanup channels on unmount
  useEffect(() => {
    return () => {
      Object.values(channels).forEach(channel => {
        supabase.removeChannel(channel);
      });
    };
  }, [channels]);

  return {
    rooms,
    messages,
    loading,
    createRoom,
    sendMessage,
    deleteMessage,
    loadMessages,
    subscribeToRoom,
    unsubscribeFromRoom
  };
};
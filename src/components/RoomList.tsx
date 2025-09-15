import React from 'react';
import { Lock, Hash, Users, Clock } from 'lucide-react';
import { Room, User } from '../types';

interface RoomListProps {
  rooms: Room[];
  activeRoom: Room | null;
  onRoomSelect: (room: Room) => void;
  currentUser: User;
}

const RoomList: React.FC<RoomListProps> = ({ rooms, activeRoom, onRoomSelect, currentUser }) => {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {rooms.map((room) => (
        <button
          key={room.id}
          onClick={() => onRoomSelect(room)}
          className={`w-full p-4 text-left hover:bg-red-900/20 transition-colors border-l-4 ${
            activeRoom?.id === room.id
              ? 'bg-red-900/30 border-red-500'
              : 'border-transparent'
          }`}
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center space-x-2">
              {room.isPrivate ? (
                <Lock className="w-4 h-4 text-red-400 flex-shrink-0" />
              ) : (
                <Hash className="w-4 h-4 text-gray-400 flex-shrink-0" />
              )}
              <span className="font-medium text-white truncate">{room.name}</span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-gray-400">
              <Users className="w-3 h-3" />
              <span>{room.memberCount}</span>
            </div>
          </div>
          
          <p className="text-sm text-gray-400 truncate mb-2">{room.description}</p>
          
          {room.lastMessage && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500 truncate flex-1">
                {room.lastMessage.sender}: {room.lastMessage.content}
              </span>
              <div className="flex items-center space-x-1 text-gray-500 ml-2">
                <Clock className="w-3 h-3" />
                <span>{formatTime(room.lastMessage.timestamp)}</span>
              </div>
            </div>
          )}
          
          <div className="mt-2 flex items-center space-x-1">
            <div 
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: room.theme.primary }}
            />
            <div 
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: room.theme.secondary }}
            />
            <div 
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: room.theme.accent }}
            />
          </div>
        </button>
      ))}
    </div>
  );
};

export default RoomList;
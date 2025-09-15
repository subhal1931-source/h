import React, { useState, useRef } from 'react';
import { Image, Video, Mic, Reply, Heart, MoreHorizontal, Play, Pause, Trash2 } from 'lucide-react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  roomTheme: {
    primary: string;
    secondary: string;
    accent: string;
  };
  onDeleteMessage?: (messageId: string) => void;
  currentUserId: string;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwn, roomTheme, onDeleteMessage, currentUserId }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const toggleAudioPlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const handleDeleteMessage = () => {
    if (onDeleteMessage && window.confirm('Are you sure you want to delete this message?')) {
      onDeleteMessage(message.id);
    }
  };

  const canDelete = message.sender.id === currentUserId;

  const getMessageIcon = () => {
    switch (message.type) {
      case 'image':
        return <Image className="w-4 h-4 text-green-400" />;
      case 'video':
        return <Video className="w-4 h-4 text-blue-400" />;
      case 'voice':
        return <Mic className="w-4 h-4 text-red-400" />;
      default:
        return null;
    }
  };

  const renderMediaContent = () => {
    if (message.type === 'image' && message.mediaUrl) {
      return (
        <div className="mt-2">
          <img
            src={message.mediaUrl}
            alt="Shared image"
            className="max-w-xs rounded-lg shadow-lg cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => window.open(message.mediaUrl, '_blank')}
          />
        </div>
      );
    }

    if (message.type === 'video' && message.mediaUrl) {
      return (
        <div className="mt-2">
          <video
            src={message.mediaUrl}
            controls
            className="max-w-xs rounded-lg shadow-lg"
            style={{ maxHeight: '300px' }}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      );
    }

    if (message.type === 'voice' && message.mediaUrl) {
      return (
        <div className="mt-2 flex items-center space-x-3 bg-black/20 rounded-lg p-3 min-w-[200px]">
          <button
            onClick={toggleAudioPlayback}
            className="w-10 h-10 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center transition-colors"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 text-white" />
            ) : (
              <Play className="w-5 h-5 text-white ml-0.5" />
            )}
          </button>
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <div className="flex-1 h-1 bg-gray-600 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 rounded-full" style={{ width: '0%' }} />
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-1">Voice message</p>
          </div>
          <audio
            ref={audioRef}
            src={message.mediaUrl}
            onEnded={handleAudioEnded}
            preload="metadata"
          />
        </div>
      );
    }

    return null;
  };

  return (
    <div 
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} group relative`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={`flex max-w-xs lg:max-w-md ${isOwn ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2`}>
        {!isOwn && (
          <img
            src={message.sender.avatar}
            alt={message.sender.name}
            className="w-8 h-8 rounded-full border-2 border-gray-600 object-cover"
          />
        )}
        
        <div className="relative">
          {!isOwn && (
            <div className="text-xs text-gray-400 mb-1 px-3">
              {message.sender.name}
            </div>
          )}
          
          <div
            className={`rounded-2xl px-4 py-2 shadow-lg ${
              isOwn
                ? 'bg-gradient-to-r from-red-600 to-red-700 text-white rounded-br-sm'
                : 'bg-gray-800 text-white rounded-bl-sm'
            }`}
            style={isOwn ? { 
              background: `linear-gradient(135deg, ${roomTheme.primary}, ${roomTheme.secondary})` 
            } : {}}
          >
            {message.type !== 'text' && (
              <div className="flex items-center space-x-2 mb-2">
                {getMessageIcon()}
                <span className="text-xs font-medium">
                  {message.type.charAt(0).toUpperCase() + message.type.slice(1)}
                </span>
              </div>
            )}
            
            <div className="break-words">{message.content}</div>
            
            {renderMediaContent()}
            
            {message.reactions.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {message.reactions.map((reaction, index) => (
                  <div
                    key={index}
                    className="bg-black/20 rounded-full px-2 py-1 text-xs flex items-center space-x-1"
                  >
                    <span>{reaction.emoji}</span>
                    <span>{reaction.users.length}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className={`text-xs text-gray-500 mt-1 ${isOwn ? 'text-right' : 'text-left'}`}>
            {formatTime(message.timestamp)}
          </div>
        </div>
        
        <div className={`${showActions ? 'opacity-100' : 'opacity-0'} transition-opacity flex space-x-1 ${isOwn ? 'mr-2' : 'ml-2'}`}>
          <button className="p-1 text-gray-400 hover:text-red-400 transition-colors">
            <Heart className="w-4 h-4" />
          </button>
          <button className="p-1 text-gray-400 hover:text-blue-400 transition-colors">
            <Reply className="w-4 h-4" />
          </button>
          {canDelete && (
            <button 
              onClick={handleDeleteMessage}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
              title="Delete message"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button className="p-1 text-gray-400 hover:text-white transition-colors">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
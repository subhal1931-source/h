import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Mic, Image, Video, Smile, Square, Play, Pause } from 'lucide-react';
import { Room, User, Message } from '../types';
import MessageBubble from './MessageBubble';

interface ChatRoomProps {
  room: Room;
  messages: Message[];
  currentUser: User;
  onSendMessage: (content: string, type?: 'text' | 'image' | 'video' | 'voice', mediaUrl?: string) => void;
  onDeleteMessage: (messageId: string) => void;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ room, messages, currentUser, onSendMessage, onDeleteMessage }) => {
  const [messageText, setMessageText] = useState('');
  const [showMediaMenu, setShowMediaMenu] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageText.trim()) {
      onSendMessage(messageText.trim());
      setMessageText('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const fileUrl = URL.createObjectURL(file);
      const fileType = file.type.startsWith('image/') ? 'image' : 
                      file.type.startsWith('video/') ? 'video' : 'text';
      onSendMessage(file.name, fileType, fileUrl);
      setShowMediaMenu(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        const duration = Math.floor(recordingTime);
        onSendMessage(`Voice message (${duration}s)`, 'voice', audioUrl);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      setShowMediaMenu(false);
    }
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Room Header */}
      <div 
        className="p-4 border-b border-gray-700/50 bg-gradient-to-r"
        style={{ 
          backgroundImage: `linear-gradient(90deg, ${room.theme.primary}20, ${room.theme.secondary}20)` 
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">{room.name}</h2>
            <p className="text-sm text-gray-300">{room.description}</p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 text-sm text-gray-300">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>{room.memberCount} online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <div className="w-16 h-16 mb-4 opacity-50 flex items-center justify-center">
              <span className="text-4xl">💬</span>
            </div>
            <p className="text-lg font-medium">No messages yet</p>
            <p className="text-sm">Be the first to start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={message.sender.id === currentUser.id}
              roomTheme={room.theme}
              onDeleteMessage={onDeleteMessage}
              currentUserId={currentUser.id}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Voice Recording Overlay */}
      {isRecording && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-2xl p-8 text-center border border-red-500">
            <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Mic className="w-10 h-10 text-white" />
            </div>
            <p className="text-white text-lg font-medium mb-2">Recording...</p>
            <p className="text-red-400 text-2xl font-mono mb-6">{formatRecordingTime(recordingTime)}</p>
            <button
              onClick={stopRecording}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-full flex items-center space-x-2 mx-auto transition-colors"
            >
              <Square className="w-5 h-5" />
              <span>Stop Recording</span>
            </button>
          </div>
        </div>
      )}

      {/* Message Input */}
      <div className="p-4 border-t border-gray-700/50 bg-black/20">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMediaMenu(!showMediaMenu)}
              className="p-2 text-gray-400 hover:text-red-400 transition-colors"
            >
              <Paperclip className="w-5 h-5" />
            </button>
            
            {showMediaMenu && (
              <div className="absolute bottom-full left-0 mb-2 bg-gray-800 rounded-lg shadow-lg p-2 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    fileInputRef.current?.click();
                    setShowMediaMenu(false);
                  }}
                  className="flex items-center space-x-2 w-full px-3 py-2 text-left hover:bg-gray-700 rounded transition-colors"
                >
                  <Image className="w-4 h-4 text-green-400" />
                  <span className="text-sm">Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    fileInputRef.current?.click();
                    setShowMediaMenu(false);
                  }}
                  className="flex items-center space-x-2 w-full px-3 py-2 text-left hover:bg-gray-700 rounded transition-colors"
                >
                  <Video className="w-4 h-4 text-blue-400" />
                  <span className="text-sm">Video</span>
                </button>
                <button
                  type="button"
                  onClick={startRecording}
                  className="flex items-center space-x-2 w-full px-3 py-2 text-left hover:bg-gray-700 rounded transition-colors"
                >
                  <Mic className="w-4 h-4 text-red-400" />
                  <span className="text-sm">Voice Note</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 relative">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder={`Message ${room.name}...`}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-full px-4 py-2 pr-12 text-white placeholder-gray-400 focus:outline-none focus:border-red-500 transition-colors"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-yellow-400 transition-colors"
            >
              <Smile className="w-5 h-5" />
            </button>
          </div>

          <button
            type="submit"
            disabled={!messageText.trim()}
            className={`p-2 rounded-full transition-all ${
              messageText.trim()
                ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white transform hover:scale-105'
                : 'bg-gray-700 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </form>
      </div>
    </div>
  );
};

export default ChatRoom;
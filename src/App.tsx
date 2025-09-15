import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Users, Plus, Search, LogOut } from 'lucide-react';
import AuthWrapper from './components/AuthWrapper';
import ChatRoom from './components/ChatRoom';
import RoomList from './components/RoomList';
import CreateRoomModal from './components/CreateRoomModal';
import UserProfile from './components/UserProfile';
import { Room, User, Message } from './types';
import { useAuth } from './hooks/useAuth';
import { useRealTimeChat } from './hooks/useRealTimeChat';

function App() {
  const { user, signOut, updateProfile } = useAuth();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarVisible, setSidebarVisible] = useState(true);

  const {
    rooms,
    messages,
    loading,
    createRoom,
    sendMessage,
    deleteMessage,
    loadMessages,
    subscribeToRoom,
    unsubscribeFromRoom
  } = useRealTimeChat(currentUser);

  // Convert Supabase user to our User type
  useEffect(() => {
    if (user) {
      const userData: User = {
        id: user.id,
        name: user.user_metadata?.display_name || 'Anonymous',
        avatar: user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`,
        isAnonymous: true,
        status: 'online'
      };
      setCurrentUser(userData);
    } else {
      setCurrentUser(null);
    }
  }, [user]);

  // Handle room selection
  const handleRoomSelect = (room: Room) => {
    // Unsubscribe from previous room
    if (activeRoom) {
      unsubscribeFromRoom(activeRoom.id);
    }
    
    // Set new active room
    setActiveRoom(room);
    
    // Load messages and subscribe to real-time updates
    loadMessages(room.id);
    subscribeToRoom(room.id);
  };

  // Handle room creation
  const handleCreateRoom = async (roomData: Omit<Room, 'id' | 'createdAt' | 'memberCount'>) => {
    const newRoom = await createRoom(roomData);
    if (newRoom) {
      setActiveRoom(newRoom);
      setShowCreateRoom(false);
      subscribeToRoom(newRoom.id);
    }
  };

  // Handle profile updates
  const handleUpdateProfile = async (updates: Partial<User>) => {
    if (!currentUser) return;

    const updatedUser = { ...currentUser, ...updates };
    setCurrentUser(updatedUser);

    // Update in Supabase
    await updateProfile({
      display_name: updates.name,
      avatar_url: updates.avatar
    });
  };

  // Handle message sending
  const handleSendMessage = (content: string, type: 'text' | 'image' | 'video' | 'voice' = 'text', mediaUrl?: string) => {
    if (!activeRoom) return;
    sendMessage(activeRoom.id, content, type, mediaUrl);
  };

  // Handle message deletion
  const handleDeleteMessage = (messageId: string) => {
    deleteMessage(messageId);
  };

  // Handle sign out
  const handleSignOut = async () => {
    // Unsubscribe from all rooms
    if (activeRoom) {
      unsubscribeFromRoom(activeRoom.id);
    }
    await signOut();
  };

  const filteredRooms = rooms.filter(room =>
    room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    room.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!currentUser) {
    return <AuthWrapper><div /></AuthWrapper>;
  }

  return (
    <AuthWrapper>
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-red-900 text-white">
        {/* Header */}
        <header className="bg-black/50 backdrop-blur-md border-b border-red-900/30 px-6 py-4">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Heart className="w-8 h-8 text-red-500 fill-red-500" />
                <MessageCircle className="w-5 h-5 text-white absolute -bottom-1 -right-1" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-red-400 to-pink-400 bg-clip-text text-transparent">
                  P❤️H Chat
                </h1>
                <p className="text-xs text-gray-400">Real-time • Connect • Share • Express</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search rooms..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-gray-800/50 border border-gray-700 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
              
              <button
                onClick={() => setShowCreateRoom(true)}
                className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 px-4 py-2 rounded-full flex items-center space-x-2 transition-all transform hover:scale-105"
              >
                <Plus className="w-4 h-4" />
                <span className="text-sm font-medium">Create Room</span>
              </button>
              
              <button
                onClick={() => setShowProfile(true)}
                className="w-10 h-10 rounded-full overflow-hidden border-2 border-red-500 hover:border-red-400 transition-colors"
              >
                <img
                  src={currentUser.avatar}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </button>

              <button
                onClick={handleSignOut}
                className="text-gray-400 hover:text-red-400 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="flex h-[calc(100vh-80px)] max-w-7xl mx-auto">
          {/* Room List Sidebar */}
          <div className={`${sidebarVisible ? 'w-80' : 'w-0'} bg-black/30 backdrop-blur-sm border-r border-red-900/30 flex flex-col transition-all duration-300 overflow-hidden`}>
            <div className="p-4 border-b border-gray-700/50">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-200">Chat Rooms</h2>
                <div className="flex items-center space-x-2 text-sm text-gray-400">
                  <Users className="w-4 h-4" />
                  <span>{rooms.length}</span>
                </div>
              </div>
              {loading && (
                <div className="text-center py-4">
                  <div className="animate-spin w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full mx-auto"></div>
                  <p className="text-sm text-gray-400 mt-2">Loading rooms...</p>
                </div>
              )}
            </div>
            
            <RoomList
              rooms={filteredRooms}
              activeRoom={activeRoom}
              onRoomSelect={handleRoomSelect}
              currentUser={currentUser}
            />
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col">
            {/* Toggle Sidebar Button */}
            <div className="absolute top-20 left-2 z-10">
              <button
                onClick={() => setSidebarVisible(!sidebarVisible)}
                className="bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm border border-red-900/30 transition-all transform hover:scale-105"
                title={sidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
              >
                <div className={`transition-transform duration-300 ${sidebarVisible ? 'rotate-0' : 'rotate-180'}`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </div>
              </button>
            </div>
            
            {activeRoom ? (
              <ChatRoom
                room={activeRoom}
                messages={messages[activeRoom.id] || []}
                currentUser={currentUser}
                onSendMessage={handleSendMessage}
                onDeleteMessage={handleDeleteMessage}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <Heart className="w-16 h-16 text-red-500 mx-auto mb-4 opacity-50" />
                  <h2 className="text-2xl font-semibold text-gray-300 mb-2">Welcome to P❤️H Chat</h2>
                  <p className="text-gray-400 mb-4">Create or select a room to start real-time chatting</p>
                  <button
                    onClick={() => setShowCreateRoom(true)}
                    className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 px-6 py-3 rounded-full transition-all transform hover:scale-105"
                  >
                    Create Your First Room
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modals */}
        {showCreateRoom && (
          <CreateRoomModal
            onClose={() => setShowCreateRoom(false)}
            onCreateRoom={handleCreateRoom}
          />
        )}

        {showProfile && (
          <UserProfile
            user={currentUser}
            onClose={() => setShowProfile(false)}
            onUpdateProfile={handleUpdateProfile}
          />
        )}
      </div>
    </AuthWrapper>
  );
}

export default App;
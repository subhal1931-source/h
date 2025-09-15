import React, { useState } from 'react';
import { Heart, User, Camera, Upload, Mail, Lock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface AuthWrapperProps {
  children: React.ReactNode;
}

const AuthWrapper: React.FC<AuthWrapperProps> = ({ children }) => {
  const { user, loading, signInAnonymously } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [avatar, setAvatar] = useState(`https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;

    setIsSigningIn(true);
    try {
      const result = await signInAnonymously(displayName.trim(), avatar);
      
      if (result?.error) {
        console.error('Authentication error:', result.error);
        alert(`Authentication failed: ${result.error.message || 'Please try again'}`);
      }
    } catch (error) {
      console.error('Sign in error:', error);
      alert('Failed to join chat. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const generateNewAvatar = () => {
    const newSeed = Date.now();
    setAvatar(`https://api.dicebear.com/7.x/avataaars/svg?seed=${newSeed}`);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        setAvatar(imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-red-900 flex items-center justify-center">
        <div className="text-center">
          <Heart className="w-16 h-16 text-red-500 mx-auto mb-4 animate-pulse" />
          <p className="text-white text-lg">Loading P❤️H Chat...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-red-900 flex items-center justify-center">
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 w-full max-w-md mx-4 shadow-2xl">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <Heart className="w-10 h-10 text-red-500 fill-red-500" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-red-400 to-pink-400 bg-clip-text text-transparent">
                P❤️H Chat
              </h1>
            </div>
            <p className="text-gray-400">Connect • Share • Express</p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-6">
            {/* Avatar Selection */}
            <div className="flex flex-col items-center">
              <div className="relative mb-4">
                <img
                  src={avatar}
                  alt="Profile"
                  className="w-20 h-20 rounded-full border-4 border-red-500 object-cover"
                />
                <div className="absolute bottom-0 right-0 flex space-x-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full transition-colors"
                    title="Upload photo"
                  >
                    <Upload className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={generateNewAvatar}
                    className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full transition-colors"
                    title="Generate avatar"
                  >
                    <Camera className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-400 text-center">
                Choose your avatar
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>

            {/* Display Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <User className="w-4 h-4 inline mr-2" />
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                placeholder="Enter your display name..."
                required
                maxLength={50}
              />
            </div>

            {/* Privacy Notice */}
            <div className="bg-red-900/20 border border-red-800 rounded-lg p-3">
              <p className="text-sm text-red-200">
                <strong>Quick Join:</strong> No registration required. Just enter your name and start chatting instantly!
              </p>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={!displayName.trim() || isSigningIn}
              className={`w-full py-3 rounded-lg font-medium transition-all transform ${
                displayName.trim() && !isSigningIn
                  ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white hover:scale-105'
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isSigningIn ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                  <span>Joining Chat...</span>
                </div>
              ) : (
                'Join P❤️H Chat'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthWrapper;
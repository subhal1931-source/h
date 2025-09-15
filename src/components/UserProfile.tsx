import React, { useState } from 'react';
import { X, Edit2, Camera, Save, User, Upload } from 'lucide-react';
import { User as UserType } from '../types';

interface UserProfileProps {
  user: UserType;
  onClose: () => void;
  onUpdateProfile: (updates: Partial<UserType>) => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ user, onClose, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user.name);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleSave = () => {
    onUpdateProfile({ name: displayName });
    setIsEditing(false);
  };

  const generateNewAvatar = () => {
    const newSeed = Date.now();
    const newAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${newSeed}`;
    onUpdateProfile({ avatar: newAvatar });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        onUpdateProfile({ avatar: imageUrl });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-gray-700 rounded-xl w-full max-w-md mx-4 shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Your Profile</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Profile Content */}
        <div className="p-6 space-y-6">
          {/* Avatar Section */}
          <div className="flex flex-col items-center">
            <div className="relative">
              <img
                src={user.avatar}
                alt="Profile"
                className="w-24 h-24 rounded-full border-4 border-red-500 object-cover"
              />
              <div className="absolute bottom-0 right-0 flex space-x-1">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full transition-colors"
                  title="Upload photo"
                >
                  <Upload className="w-4 h-4" />
                </button>
                <button
                  onClick={generateNewAvatar}
                  className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full transition-colors"
                  title="Generate avatar"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-400 mt-2 text-center">
              Upload your photo or generate a new avatar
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
              Display Name
            </label>
            {isEditing ? (
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500 transition-colors"
                />
                <button
                  onClick={handleSave}
                  className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  <Save className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between bg-gray-800 border border-gray-700 rounded-lg px-3 py-2">
                <span className="text-white">{user.name}</span>
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-gray-400 hover:text-red-400 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* User Status */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Account Type
            </label>
            <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2">
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5 text-blue-400" />
                <span className="text-white">Anonymous User</span>
                <div className="bg-blue-600 text-xs px-2 py-1 rounded-full">
                  Free
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                You're browsing anonymously. Your data is not stored permanently.
              </p>
            </div>
          </div>

          {/* Activity Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-800/50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-red-400">5</p>
              <p className="text-sm text-gray-400">Rooms Joined</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-green-400">23</p>
              <p className="text-sm text-gray-400">Messages Sent</p>
            </div>
          </div>

          {/* Privacy Notice */}
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-3">
            <p className="text-sm text-red-200">
              <strong>Privacy:</strong> Your anonymous session will expire when you close the browser. 
              No personal data is permanently stored.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
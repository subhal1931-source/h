import React, { useState } from 'react';
import { X, Lock, Hash, Palette } from 'lucide-react';
import { Room } from '../types';

interface CreateRoomModalProps {
  onClose: () => void;
  onCreateRoom: (roomData: Omit<Room, 'id' | 'createdAt' | 'memberCount'>) => void;
}

const CreateRoomModal: React.FC<CreateRoomModalProps> = ({ onClose, onCreateRoom }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isPrivate: false,
    theme: {
      primary: '#dc2626',
      secondary: '#b91c1c',
      accent: '#f87171'
    }
  });

  const themePresets = [
    { name: 'Passionate Red', primary: '#dc2626', secondary: '#b91c1c', accent: '#f87171' },
    { name: 'Royal Purple', primary: '#7c3aed', secondary: '#5b21b6', accent: '#a855f7' },
    { name: 'Ocean Blue', primary: '#2563eb', secondary: '#1d4ed8', accent: '#60a5fa' },
    { name: 'Forest Green', primary: '#059669', secondary: '#047857', accent: '#34d399' },
    { name: 'Sunset Orange', primary: '#ea580c', secondary: '#c2410c', accent: '#fb923c' },
    { name: 'Deep Pink', primary: '#db2777', secondary: '#be185d', accent: '#f472b6' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name.trim()) {
      onCreateRoom(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Create New Room</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Room Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500 transition-colors"
              placeholder="Enter room name..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-red-500 transition-colors h-20 resize-none"
              placeholder="Describe your room..."
              required
            />
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
            <div className="flex items-center space-x-3">
              {formData.isPrivate ? (
                <Lock className="w-5 h-5 text-red-400" />
              ) : (
                <Hash className="w-5 h-5 text-gray-400" />
              )}
              <div>
                <p className="text-white font-medium">
                  {formData.isPrivate ? 'Private Room' : 'Public Room'}
                </p>
                <p className="text-xs text-gray-400">
                  {formData.isPrivate ? 'Invitation only' : 'Anyone can join'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, isPrivate: !formData.isPrivate })}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                formData.isPrivate ? 'bg-red-600' : 'bg-gray-600'
              }`}
            >
              <div
                className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
                  formData.isPrivate ? 'transform translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <Palette className="w-4 h-4 inline mr-2" />
              Room Theme
            </label>
            <div className="grid grid-cols-2 gap-2">
              {themePresets.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => setFormData({ ...formData, theme: preset })}
                  className={`p-3 rounded-lg border transition-all ${
                    formData.theme.primary === preset.primary
                      ? 'border-white shadow-lg'
                      : 'border-gray-600 hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center space-x-2 mb-1">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: preset.primary }}
                    />
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: preset.secondary }}
                    />
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: preset.accent }}
                    />
                  </div>
                  <p className="text-xs text-gray-300">{preset.name}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-lg transition-all transform hover:scale-105"
            >
              Create Room
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRoomModal;
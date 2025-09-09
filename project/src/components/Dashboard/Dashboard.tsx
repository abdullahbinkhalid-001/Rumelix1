import React, { useState } from 'react';
import { RefreshCw, Search, User, Settings } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useRoom } from '../../contexts/RoomContext';
import { useLanguage } from '../../contexts/LanguageContext';
import RoomCard from './RoomCard';
import CreateRoomModal from './CreateRoomModal';
import SettingsModal from '../Settings/SettingsModal';
import PrivateRoomJoinDialog from './PrivateRoomJoinDialog';
import { Room } from '../../types';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { rooms, createRoom, joinRoom, refreshRooms, requestToJoinPrivateRoom } = useRoom();
  const { t } = useLanguage();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [selectedPrivateRoom, setSelectedPrivateRoom] = useState<Room | null>(null);
  const [isPrivateRoomDialogOpen, setIsPrivateRoomDialogOpen] = useState(false);

  const filteredRooms = rooms.filter(room =>
    room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    room.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateRoom = (name: string, description: string, isPrivate: boolean, scheduledFor?: Date) => {
    createRoom(name, description, isPrivate, scheduledFor);
  };

  const handleJoinRoom = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId);
    if (!room) return;

    // Check if room is private and user is not the owner
    if (room.isPrivate && room.createdBy !== user?.username) {
      setSelectedPrivateRoom(room);
      setIsPrivateRoomDialogOpen(true);
    } else {
      // Join public room or own private room directly
      try {
        joinRoom(roomId, 'listener');
      } catch (error) {
        console.error('Join error:', error);
      }
    }
  };

  const handleSendJoinRequest = () => {
    if (selectedPrivateRoom) {
      try {
        requestToJoinPrivateRoom(selectedPrivateRoom.id, 'listener');
      } catch (error) {
        console.error('Join request error:', error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Rumelix
              </h1>
              <span className="text-gray-400">|</span>
              <h2 className="text-lg font-medium text-gray-700">{t('dashboard.title')}</h2>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={refreshRooms}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Refresh rooms"
              >
                <RefreshCw className="w-5 h-5" />
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <User className="w-5 h-5" />
                  <span className="hidden sm:block">{user?.username}</span>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                    <button
                      onClick={() => {
                        setIsSettingsModalOpen(true);
                        setShowUserMenu(false);
                      }}
                      className="flex items-center space-x-2 w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50"
                    >
                      <Settings className="w-4 h-4" />
                      <span>{t('settings.title')}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder={t('dashboard.search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* Room Grid */}
        {filteredRooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onJoin={handleJoinRoom}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? 'No rooms found' : t('dashboard.noRooms')}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm 
                ? 'Try adjusting your search terms'
                : t('dashboard.noRoomsDescription')
              }
            </p>
            {!searchTerm && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 mx-auto"
              >
                {t('dashboard.createFirst')}
              </button>
            )}
          </div>
        )}
      </main>

      <CreateRoomModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateRoom={handleCreateRoom}
      />
      
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
      
      <PrivateRoomJoinDialog
        room={selectedPrivateRoom}
        isOpen={isPrivateRoomDialogOpen}
        onClose={() => {
          setIsPrivateRoomDialogOpen(false);
          setSelectedPrivateRoom(null);
        }}
        onSendRequest={handleSendJoinRequest}
      />

      {showUserMenu && (
        <div
          className="fixed inset-0 z-5"
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;
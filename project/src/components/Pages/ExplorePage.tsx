import React, { useState } from 'react';
import { Search, TrendingUp, Users, Clock, Filter, X, Calendar } from 'lucide-react';
import { useRoom } from '../../contexts/RoomContext';
import { useAuth } from '../../contexts/AuthContext';
import RoomCard from '../Dashboard/RoomCard';
import FilterModal, { FilterOptions } from './FilterModal';
import PrivateRoomJoinDialog from '../Dashboard/PrivateRoomJoinDialog';
import { Room } from '../../types';

const ExplorePage: React.FC = () => {
  const { rooms, joinRoom, requestToJoinPrivateRoom } = useRoom();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedPrivateRoom, setSelectedPrivateRoom] = useState<Room | null>(null);
  const [isPrivateRoomDialogOpen, setIsPrivateRoomDialogOpen] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    category: 'all',
    roomType: 'all',
    sortBy: 'newest'
  });

  const categories = [
    { id: 'all', label: 'All', icon: Users },
    { id: 'trending', label: 'Trending', icon: TrendingUp },
    { id: 'recent', label: 'Recent', icon: Clock },
    { id: 'scheduled', label: 'Scheduled', icon: Calendar }
  ];

  // Enhanced filtering logic
  const getFilteredAndSortedRooms = () => {
    let filteredRooms = rooms.filter(room => {
      // Search filter
    const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (!matchesSearch) return false;

      // Category filter (enhanced)
      if (filters.category !== 'all') {
        const roomCategory = getCategoryFromRoom(room);
        if (roomCategory !== filters.category) return false;
      }

      // Room type filter
      if (filters.roomType !== 'all') {
        switch (filters.roomType) {
          case 'live':
            if (!room.currentSpeaker) return false;
            break;
          case 'private':
            if (!room.isPrivate) return false;
            break;
          case 'public':
            if (room.isPrivate) return false;
            break;
          case 'scheduled':
            // For demo purposes, consider rooms without current speaker as scheduled
            if (room.currentSpeaker) return false;
            break;
        }
      }

      // Legacy category filter for quick buttons
      if (selectedCategory === 'trending') {
        return room.participantCount >= 15;
      }
      if (selectedCategory === 'recent') {
        const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
        return new Date(room.createdAt) > hourAgo;
      }
      if (selectedCategory === 'scheduled') {
        return room.isScheduled && room.scheduledFor && room.scheduledFor > new Date();
      }

      return true;
    });

    // Sort rooms
    filteredRooms.sort((a, b) => {
      switch (filters.sortBy) {
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'most_active':
          return b.participantCount - a.participantCount;
        case 'least_active':
          return a.participantCount - b.participantCount;
        case 'most_participants':
          return b.participantCount - a.participantCount;
        case 'alphabetical':
          return a.name.localeCompare(b.name);
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return filteredRooms;
  };

  // Helper function to determine room category based on name/description
  const getCategoryFromRoom = (room: any): string => {
    const text = (room.name + ' ' + room.description).toLowerCase();
    
    if (text.includes('tech') || text.includes('programming') || text.includes('coding') || text.includes('software')) return 'tech';
    if (text.includes('music') || text.includes('art') || text.includes('creative')) return 'music';
    if (text.includes('business') || text.includes('startup') || text.includes('entrepreneur') || text.includes('investment')) return 'business';
    if (text.includes('health') || text.includes('fitness') || text.includes('wellness') || text.includes('psychology')) return 'health';
    if (text.includes('game') || text.includes('gaming') || text.includes('esports')) return 'gaming';
    if (text.includes('travel') || text.includes('culture') || text.includes('language')) return 'travel';
    if (text.includes('science') || text.includes('research') || text.includes('climate')) return 'science';
    if (text.includes('book') || text.includes('writing') || text.includes('education')) return 'education';
    if (text.includes('philosophy') || text.includes('politics')) return 'politics';
    
    return 'lifestyle'; // default category
  };

  const filteredRooms = getFilteredAndSortedRooms();

  const handleApplyFilters = (newFilters: FilterOptions) => {
    setFilters(newFilters);
    // Reset category selection when using advanced filters
    if (newFilters.category !== 'all' || newFilters.roomType !== 'all' || newFilters.sortBy !== 'newest') {
      setSelectedCategory('all');
    }
  };

  const handleResetFilters = () => {
    setFilters({ category: 'all', roomType: 'all', sortBy: 'newest' });
    setSelectedCategory('all');
  };

  const hasActiveFilters = filters.category !== 'all' || 
                          filters.roomType !== 'all' || 
                          filters.sortBy !== 'newest';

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
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Explore
            </h1>
            <button 
                onClick={() => setIsFilterModalOpen(true)}
                className={`relative p-2 rounded-lg transition-colors ${
                  hasActiveFilters
                    ? 'text-purple-600 bg-purple-100 hover:bg-purple-200'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title="Filter rooms"
            >
              <Filter className="w-5 h-5" />
              {hasActiveFilters && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-purple-600 rounded-full"></div>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="bg-purple-50 border-b border-purple-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center space-x-4 text-sm">
              <span className="text-purple-700 font-medium">Active filters:</span>
              <div className="flex items-center space-x-2">
                {filters.category !== 'all' && (
                  <span className="bg-purple-200 text-purple-800 px-2 py-1 rounded-full text-xs">
                    {filters.category.charAt(0).toUpperCase() + filters.category.slice(1)}
                  </span>
                )}
                {filters.roomType !== 'all' && (
                  <span className="bg-purple-200 text-purple-800 px-2 py-1 rounded-full text-xs">
                    {filters.roomType.charAt(0).toUpperCase() + filters.roomType.slice(1)}
                  </span>
                )}
                {filters.sortBy !== 'newest' && (
                  <span className="bg-purple-200 text-purple-800 px-2 py-1 rounded-full text-xs">
                    {filters.sortBy.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                )}
                <button
                  onClick={handleResetFilters}
                  className="flex items-center space-x-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm hover:bg-purple-200 transition-colors"
                >
                  <X className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search rooms, topics, or creators..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex space-x-2 mb-6 overflow-x-auto">
          {categories.map((category) => {
            const Icon = category.icon;
            const isActive = selectedCategory === category.id;
            
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{category.label}</span>
              </button>
            );
          })}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-purple-600">{rooms.length}</div>
            <div className="text-sm text-gray-600">Active Rooms</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-green-600">
              {rooms.reduce((sum, room) => sum + room.participantCount, 0)}
            </div>
            <div className="text-sm text-gray-600">Total Users</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-blue-600">
              {rooms.filter(room => room.currentSpeaker).length}
            </div>
            <div className="text-sm text-gray-600">Live Now</div>
          </div>
        </div>

        {/* Rooms Grid */}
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
            <h3 className="text-lg font-medium text-gray-900 mb-2">No rooms found</h3>
            <p className="text-gray-500">
              Try adjusting your search terms or browse different categories
            </p>
          </div>
        )}
      </main>

      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filters={filters}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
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
    </div>
  );
};

export default ExplorePage;
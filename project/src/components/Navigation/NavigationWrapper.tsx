import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useRoom } from '../../contexts/RoomContext';
import BottomNavigation from './BottomNavigation';
import Dashboard from '../Dashboard/Dashboard';
import ExplorePage from '../Pages/ExplorePage';
import NotificationsPage from '../Pages/NotificationsPage';
import MessagesPage from '../Pages/MessagesPage';
import CreateRoomModal from '../Dashboard/CreateRoomModal';

interface NavigationWrapperProps {
  children: React.ReactNode;
}

const NavigationWrapper: React.FC<NavigationWrapperProps> = ({ children }) => {
  const { user } = useAuth();
  const { currentRoom, createRoom } = useRoom();
  const [activeTab, setActiveTab] = useState('home');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Don't show navigation if user is not logged in
  if (!user) {
    return <>{children}</>;
  }

  // Don't show navigation if user is in a voice room
  if (currentRoom) {
    return <>{children}</>;
  }

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  const handleCreateRoom = () => {
    setIsCreateModalOpen(true);
  };

  const handleCreateRoomSubmit = (name: string, description: string, isPrivate: boolean) => {
    createRoom(name, description, isPrivate);
    setIsCreateModalOpen(false);
  };
  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Dashboard />;
      case 'explore':
        return <ExplorePage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'messages':
        return <MessagesPage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {renderContent()}
      <BottomNavigation
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onCreateRoom={handleCreateRoom}
        isInRoom={!!currentRoom}
      />
      <CreateRoomModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateRoom={handleCreateRoomSubmit}
      />
    </div>
  );
};

export default NavigationWrapper;
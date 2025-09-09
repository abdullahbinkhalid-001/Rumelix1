import React from 'react';
import { Home, Compass, Plus, Bell, MessageCircle } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useNotifications } from '../../contexts/NotificationContext';

interface BottomNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isInRoom?: boolean;
  onCreateRoom?: () => void;
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({ 
  activeTab, 
  onTabChange, 
  isInRoom = false,
  onCreateRoom
}) => {
  const { t } = useLanguage();
  const { 
    unreadNotificationCount, 
    unreadMessageCount, 
    hasViewedNotifications, 
    hasViewedMessages,
    markNotificationsAsViewed,
    markMessagesAsViewed
  } = useNotifications();
  
  const navItems = [
    { id: 'home', icon: Home, label: t('nav.home') },
    { id: 'explore', icon: Compass, label: t('nav.explore') },
    { id: 'create', icon: Plus, label: 'Create', isSpecial: true },
    { id: 'notifications', icon: Bell, label: t('nav.notifications') },
    { id: 'messages', icon: MessageCircle, label: t('nav.messages') }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="max-w-md mx-auto px-4 py-2">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isCreateButton = item.isSpecial;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'create' && onCreateRoom) {
                    onCreateRoom();
                  } else if (item.id === 'notifications') {
                    markNotificationsAsViewed();
                    onTabChange(item.id);
                  } else if (item.id === 'messages') {
                    markMessagesAsViewed();
                    onTabChange(item.id);
                  } else {
                    onTabChange(item.id);
                  }
                }}
                className={`relative flex flex-col items-center justify-center p-2 transition-all duration-200 ${
                  isCreateButton
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full p-4 shadow-lg hover:from-purple-700 hover:to-indigo-700 transform hover:scale-105'
                    : isActive
                    ? 'text-purple-600'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {/* Create button special styling */}
                {isCreateButton ? (
                  <div className="relative">
                    <Icon className="w-6 h-6" />
                  </div>
                ) : (
                  <>
                    <Icon className={`w-6 h-6 ${isActive ? 'mb-1' : 'mb-1'}`} />
                    <span className={`text-xs font-medium ${
                      isActive ? 'text-purple-600' : 'text-gray-400'
                    }`}>
                      {item.label}
                    </span>
                    
                    {/* Active indicator */}
                    {isActive && (
                      <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-purple-600 rounded-full"></div>
                    )}
                  </>
                )}
                
                {/* Notification badges */}
                {item.id === 'notifications' && !hasViewedNotifications && unreadNotificationCount > 0 && (
                  <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-xs rounded-full flex items-center justify-center px-1">
                    {unreadNotificationCount}
                  </div>
                )}
                
                {item.id === 'messages' && !hasViewedMessages && unreadMessageCount > 0 && (
                  <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-green-500 text-white text-xs rounded-full flex items-center justify-center px-1">
                    {unreadMessageCount}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BottomNavigation;
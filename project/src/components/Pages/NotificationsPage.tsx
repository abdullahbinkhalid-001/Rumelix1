import React from 'react';
import { Bell, Users, Mic, MessageCircle, Clock, Check } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';

const NotificationsPage: React.FC = () => {
  const { 
    notifications, 
    unreadNotificationCount, 
    hasViewedNotifications,
    markNotificationAsRead 
  } = useNotifications();

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Mic': return Mic;
      case 'Users': return Users;
      case 'MessageCircle': return MessageCircle;
      case 'Bell': return Bell;
      default: return Bell;
    }
  };

  const handleMarkAllRead = () => {
    notifications.forEach(notification => {
      if (!notification.read) {
        markNotificationAsRead(notification.id);
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Notifications
              </h1>
              {!hasViewedNotifications && unreadNotificationCount > 0 && (
                <div className="min-w-[20px] h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center px-2">
                  {unreadNotificationCount}
                </div>
              )}
            </div>
            <button 
              onClick={handleMarkAllRead}
              className="text-purple-600 hover:text-purple-700 font-medium text-sm"
            >
              Mark all read
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Notifications List */}
        <div className="space-y-3">
          {notifications.map((notification) => {
            const Icon = getIconComponent(notification.icon);
            
            return (
              <div
                key={notification.id}
                className={`bg-white rounded-xl p-4 shadow-sm border transition-all duration-200 hover:shadow-md ${
                  !notification.read ? 'border-purple-200 bg-purple-50/30' : 'border-gray-200'
                }`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${notification.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className={`font-medium ${!notification.read ? 'text-gray-900' : 'text-gray-700'}`}>
                        {notification.title}
                      </h3>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                      )}
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-2">
                      {notification.message}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1 text-xs text-gray-500">
                        <Clock className="w-3 h-3" />
                        <span>{notification.time}</span>
                      </div>
                      
                      {notification.type === 'speaker_request' && notification.message.includes('wants to speak') && (
                        <div className="flex items-center space-x-2">
                          <button className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-medium hover:bg-green-200 transition-colors">
                            Approve
                          </button>
                          <button className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-medium hover:bg-red-200 transition-colors">
                            Deny
                          </button>
                        </div>
                      )}
                      
                      {notification.type === 'room_invite' && (
                        <div className="flex items-center space-x-2">
                          <button className="bg-purple-100 text-purple-600 px-3 py-1 rounded-full text-xs font-medium hover:bg-purple-200 transition-colors">
                            Join
                          </button>
                          <button className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium hover:bg-gray-200 transition-colors">
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {notifications.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
            <p className="text-gray-500">
              You're all caught up! New notifications will appear here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default NotificationsPage;
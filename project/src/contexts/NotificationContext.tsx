import React, { createContext, useContext, useState, useEffect } from 'react';

interface Notification {
  id: string;
  type: 'speaker_request' | 'room_invite' | 'message' | 'room_activity';
  title: string;
  message: string;
  time: string;
  read: boolean;
  icon: any;
  color: string;
  timestamp: number;
}

interface Message {
  id: string;
  senderId: string;
  content: string;
  time: string;
  isOwn: boolean;
  timestamp: number;
}

interface Conversation {
  id: string;
  name: string;
  lastMessage: string;
  time: string;
  unread: number;
  avatar: string;
  online: boolean;
  messages: Message[];
  lastViewed: number;
}

interface NotificationContextType {
  notifications: Notification[];
  conversations: Conversation[];
  unreadNotificationCount: number;
  unreadMessageCount: number;
  hasViewedNotifications: boolean;
  hasViewedMessages: boolean;
  markNotificationsAsViewed: () => void;
  markMessagesAsViewed: () => void;
  markNotificationAsRead: (id: string) => void;
  markConversationAsRead: (id: string) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  addMessage: (conversationId: string, message: Omit<Message, 'id' | 'timestamp'>) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [hasViewedNotifications, setHasViewedNotifications] = useState(false);
  const [hasViewedMessages, setHasViewedMessages] = useState(false);

  // Initialize with mock data on first load
  useEffect(() => {
    const initializeData = () => {
      const mockNotifications: Notification[] = [
        {
          id: '1',
          type: 'speaker_request',
          title: 'Speaker Request Approved',
          message: 'Your request to speak in "Tech Talk" has been approved',
          time: '2 minutes ago',
          read: false,
          icon: 'Mic',
          color: 'text-green-600 bg-green-100',
          timestamp: Date.now() - 2 * 60 * 1000
        },
        {
          id: '2',
          type: 'room_invite',
          title: 'Room Invitation',
          message: 'alice_dev invited you to join "Psychology Corner"',
          time: '15 minutes ago',
          read: false,
          icon: 'Users',
          color: 'text-purple-600 bg-purple-100',
          timestamp: Date.now() - 15 * 60 * 1000
        },
        {
          id: '3',
          type: 'message',
          title: 'New Message',
          message: 'You have new messages from techguru',
          time: '1 hour ago',
          read: false,
          icon: 'MessageCircle',
          color: 'text-blue-600 bg-blue-100',
          timestamp: Date.now() - 60 * 60 * 1000
        }
      ];

      const mockConversations: Conversation[] = [
        {
          id: '1',
          name: 'techguru',
          lastMessage: 'Hey, great discussion in the Tech Talk room!',
          time: '2m ago',
          unread: 2,
          avatar: 'T',
          online: true,
          lastViewed: 0,
          messages: [
            {
              id: '1',
              senderId: 'techguru',
              content: 'Hey, great discussion in the Tech Talk room!',
              time: '2:30 PM',
              isOwn: false,
              timestamp: Date.now() - 2 * 60 * 1000
            },
            {
              id: '2',
              senderId: 'techguru',
              content: 'Your insights on React performance were really helpful',
              time: '2:31 PM',
              isOwn: false,
              timestamp: Date.now() - 1 * 60 * 1000
            }
          ]
        },
        {
          id: '2',
          name: 'alice_dev',
          lastMessage: 'Thanks for the invite to Psychology Corner',
          time: '15m ago',
          unread: 1,
          avatar: 'A',
          online: true,
          lastViewed: 0,
          messages: [
            {
              id: '1',
              senderId: 'alice_dev',
              content: 'Thanks for the invite to Psychology Corner',
              time: '1:45 PM',
              isOwn: false,
              timestamp: Date.now() - 15 * 60 * 1000
            }
          ]
        },
        {
          id: '3',
          name: 'musiclover',
          lastMessage: 'That song recommendation was perfect!',
          time: '1h ago',
          unread: 0,
          avatar: 'M',
          online: false,
          lastViewed: Date.now() - 30 * 60 * 1000,
          messages: [
            {
              id: '1',
              senderId: 'musiclover',
              content: 'That song recommendation was perfect!',
              time: '12:30 PM',
              isOwn: false,
              timestamp: Date.now() - 60 * 60 * 1000
            }
          ]
        }
      ];

      setNotifications(mockNotifications);
      setConversations(mockConversations);
    };

    initializeData();
  }, []);

  const unreadNotificationCount = notifications.filter(n => !n.read).length;
  const unreadMessageCount = conversations.reduce((total, conv) => total + conv.unread, 0);

  const markNotificationsAsViewed = () => {
    setHasViewedNotifications(true);
  };

  const markMessagesAsViewed = () => {
    setHasViewedMessages(true);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markConversationAsRead = (id: string) => {
    setConversations(prev => prev.map(conv => 
      conv.id === id 
        ? { ...conv, unread: 0, lastViewed: Date.now() }
        : conv
    ));
  };

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };
    setNotifications(prev => [newNotification, ...prev]);
    setHasViewedNotifications(false);
  };

  const addMessage = (conversationId: string, message: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...message,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };

    setConversations(prev => prev.map(conv => {
      if (conv.id === conversationId) {
        return {
          ...conv,
          messages: [...conv.messages, newMessage],
          lastMessage: message.content,
          time: 'now',
          unread: conv.unread + (message.isOwn ? 0 : 1)
        };
      }
      return conv;
    }));
    
    if (!message.isOwn) {
      setHasViewedMessages(false);
    }
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      conversations,
      unreadNotificationCount,
      unreadMessageCount,
      hasViewedNotifications,
      hasViewedMessages,
      markNotificationsAsViewed,
      markMessagesAsViewed,
      markNotificationAsRead,
      markConversationAsRead,
      addNotification,
      addMessage
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
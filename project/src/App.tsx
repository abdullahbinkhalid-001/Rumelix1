import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { RoomProvider, useRoom } from './contexts/RoomContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { NotificationProvider } from './contexts/NotificationContext';
import NavigationWrapper from './components/Navigation/NavigationWrapper';
import AuthForm from './components/Auth/AuthForm';
import EmailCallback from './components/Auth/EmailCallback';
import Dashboard from './components/Dashboard/Dashboard';
import VoiceRoom from './components/VoiceRoom/VoiceRoom';
import JoinRequestModal from './components/VoiceRoom/JoinRequestModal';
import Toast from './components/Common/Toast';

const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  const { currentRoom, pendingJoinRequest, cancelJoinRequest } = useRoom();
  const { toast } = useLanguage();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading Rumelix...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  if (currentRoom) {
    return <VoiceRoom />;
  }

  return (
    <>
      <NavigationWrapper>
        <Dashboard />
      </NavigationWrapper>
      {pendingJoinRequest && (
        <JoinRequestModal
          request={pendingJoinRequest}
          onCancel={cancelJoinRequest}
        />
      )}
      {toast && <Toast message={toast.message} visible={toast.visible} />}
    </>
  );
};

function App() {
  return (
    <Router>
      <LanguageProvider>
        <NotificationProvider>
          <AuthProvider>
            <RoomProvider>
              <Routes>
                <Route path="/auth/callback" element={<EmailCallback />} />
                <Route path="*" element={<AppContent />} />
              </Routes>
            </RoomProvider>
          </AuthProvider>
        </NotificationProvider>
      </LanguageProvider>
    </Router>
  );
}

export default App;
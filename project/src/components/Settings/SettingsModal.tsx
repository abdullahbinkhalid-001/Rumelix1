import React from 'react';
import { X, Globe, LogOut, Check, Share2, User, Mic, Edit3, Radio } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage, Language } from '../../contexts/LanguageContext';
import { useRoom } from '../../contexts/RoomContext';
import { uploadVoiceBio } from '../../services/supabase/storage';
import { updateUserProfile } from '../../services/supabase/auth';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { autoRecordingEnabled, setAutoRecordingEnabled } = useRoom();

  const [showBioModal, setShowBioModal] = React.useState(false);
  const [bioText, setBioText] = React.useState(user?.bio || '');
  const [isRecording, setIsRecording] = React.useState(false);
  const [recordingTime, setRecordingTime] = React.useState(0);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const recordingIntervalRef = React.useRef<NodeJS.Timeout>();

  // Get user initials
  const getUserInitials = (username: string) => {
    return username.slice(0, 2).toUpperCase();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join me on Rumelix',
          text: `Check out my profile on Rumelix - ${user?.username}`,
          url: window.location.origin
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: copy to clipboard
      const shareText = `Check out my profile on Rumelix - ${user?.username}\n${window.location.origin}`;
      navigator.clipboard.writeText(shareText);
      alert('Profile link copied to clipboard!');
    }
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        // In a real app, you'd upload this to your server
        console.log('Voice bio recorded:', url);
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  const handleVoiceRecordingStop = async (blob: Blob) => {
    if (!user) return;
    
    try {
      console.log('🎙️ Uploading voice bio...');
      const voiceBioUrl = await uploadVoiceBio(user.id, blob);
      
      // Update user profile with voice bio URL
      await updateUserProfile(user.id, { voice_bio: voiceBioUrl });
      
      console.log('✅ Voice bio uploaded and saved successfully');
      alert('Voice bio saved successfully!');
    } catch (error) {
      console.error('❌ Voice bio upload failed:', error);
      alert('Failed to save voice bio. Please try again.');
    }
  };
  const saveBio = () => {
    if (!user) return;
    
    // Update bio in Supabase
    updateUserProfile(user.id, { bio: bioText })
      .then(() => {
        console.log('✅ Bio updated successfully');
      })
      .catch((error) => {
        console.error('❌ Bio update failed:', error);
        alert('Failed to update bio. Please try again.');
      });
      
    setShowBioModal(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage);
  };

  const handleSignOut = () => {
    logout();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">{t('settings.title')}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Settings Content */}
        <div className="p-6 space-y-6">
          {/* User Profile Section */}
          <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
              {user && getUserInitials(user.username)}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800">{user?.username}</h3>
              <p className="text-sm text-gray-600">
                {user?.bio || 'No bio added yet'}
              </p>
            </div>
            <button
              onClick={() => setShowBioModal(true)}
              className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
              title="Edit bio"
            >
              <Edit3 className="w-5 h-5" />
            </button>
          </div>

          {/* Share Profile */}
          <div>
            <button
              onClick={handleShare}
              className="w-full flex items-center space-x-3 p-4 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Share2 className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-left">
                <p className="font-medium">Share Profile</p>
                <p className="text-sm text-blue-500">Invite friends to connect</p>
              </div>
            </button>
          </div>

          {/* Language Setting */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Globe className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-800">{t('settings.language')}</h3>
                <p className="text-sm text-gray-600">{t('settings.language.description')}</p>
              </div>
            </div>

            {/* Language Options */}
            <div className="space-y-2">
              <button
                onClick={() => handleLanguageChange('en')}
                className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all duration-200 ${
                  language === 'en'
                    ? 'border-purple-300 bg-purple-50 text-purple-700'
                    : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-4 bg-gradient-to-r from-blue-500 to-red-500 rounded-sm flex items-center justify-center">
                    <span className="text-xs text-white font-bold">EN</span>
                  </div>
                  <span className="font-medium">{t('language.english')}</span>
                </div>
                {language === 'en' && (
                  <Check className="w-5 h-5 text-purple-600" />
                )}
              </button>

              <button
                onClick={() => handleLanguageChange('et')}
                className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all duration-200 ${
                  language === 'et'
                    ? 'border-purple-300 bg-purple-50 text-purple-700'
                    : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-4 bg-gradient-to-b from-blue-500 via-black to-white rounded-sm flex items-center justify-center">
                    <span className="text-xs text-white font-bold">ET</span>
                  </div>
                  <span className="font-medium">{t('language.estonian')}</span>
                </div>
                {language === 'et' && (
                  <Check className="w-5 h-5 text-purple-600" />
                )}
              </button>
            </div>
          </div>

          {/* Auto-Recording Setting */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-red-100 rounded-lg">
                <Radio className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="font-medium text-gray-800">Auto-Record Rooms</p>
                <p className="text-sm text-gray-600">Automatically record when hosting rooms</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoRecordingEnabled}
                onChange={(e) => setAutoRecordingEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>

          {/* Sign Out */}
          <div className="pt-4 border-t border-gray-100">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center space-x-3 p-4 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
            >
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <LogOut className="w-5 h-5 text-red-600" />
              </div>
              <div className="text-left">
                <p className="font-medium">Sign Out</p>
                <p className="text-sm text-red-500">Log out of your account</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Bio Modal */}
      {showBioModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-60">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-800">Edit Bio</h3>
              <button
                onClick={() => setShowBioModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Text Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Text Bio
                </label>
                <textarea
                  value={bioText}
                  onChange={(e) => setBioText(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  placeholder="Tell others about yourself..."
                  rows={4}
                  maxLength={200}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {bioText.length}/200 characters
                </p>
              </div>

              {/* Voice Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Voice Bio
                </label>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
                    className={`flex items-center space-x-2 px-4 py-3 rounded-lg transition-colors ${
                      isRecording
                        ? 'bg-red-100 text-red-600 hover:bg-red-200'
                        : 'bg-purple-100 text-purple-600 hover:bg-purple-200'
                    }`}
                  >
                    <Mic className="w-5 h-5" />
                    <span>
                      {isRecording ? `Recording... ${formatTime(recordingTime)}` : 'Record Voice Bio'}
                    </span>
                  </button>
                  
                  {isRecording && (
                    <div className="flex space-x-1">
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={i}
                          className="w-2 h-4 bg-red-500 rounded-full animate-bounce"
                          style={{ animationDelay: `${i * 0.1}s` }}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Record a 30-second voice introduction
                </p>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50">
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowBioModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={saveBio}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 px-4 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-200"
                >
                  Save Bio
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsModal;
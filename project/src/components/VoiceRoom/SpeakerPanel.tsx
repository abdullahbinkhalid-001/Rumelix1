import React from 'react';
import { Mic, MicOff, Crown, UserMinus } from 'lucide-react';
import { RoomParticipant } from '../../types';

interface SpeakerPanelProps {
  speakers: RoomParticipant[];
  currentUserId?: string;
  isHost: boolean;
  onToggleMute: (speakerId: string) => void;
  onRemoveSpeaker: (speakerId: string) => void;
}

const SpeakerPanel: React.FC<SpeakerPanelProps> = ({
  speakers,
  currentUserId,
  isHost,
  onToggleMute,
  onRemoveSpeaker
}) => {
  if (speakers.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Current Speakers</h3>
        <div className="text-center py-8 text-gray-500">
          <Mic className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          <p>No speakers in this room</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center space-x-2">
        <Mic className="w-5 h-5 text-purple-600" />
        <span>Current Speakers ({speakers.length}/5)</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {speakers.map((speaker) => (
          <div
            key={speaker.user.id}
            className={`relative p-4 rounded-lg border-2 transition-all duration-200 ${
              speaker.isSpeaking && !speaker.isMuted
                ? 'border-green-300 bg-green-50'
                : 'border-gray-200 bg-gray-50'
            }`}
          >
            {/* Speaker Avatar */}
            <div className="flex items-center space-x-3 mb-3">
              <div className={`relative w-12 h-12 rounded-full flex items-center justify-center text-white font-medium ${
                speaker.isSpeaking && !speaker.isMuted
                  ? 'bg-green-500'
                  : 'bg-gray-400'
              }`}>
                {speaker.user.username.slice(0, 2).toUpperCase()}
                
                {/* Speaking animation */}
                {speaker.isSpeaking && !speaker.isMuted && (
                  <div className="absolute -inset-1 rounded-full border-2 border-green-400 animate-ping"></div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-1">
                  <span className={`font-medium truncate ${
                    speaker.user.id === currentUserId ? 'text-purple-600' : 'text-gray-800'
                  }`}>
                    {speaker.user.username}
                    {speaker.user.id === currentUserId && ' (You)'}
                  </span>
                  
                  {speaker.isHost && (
                    <Crown className="w-4 h-4 text-yellow-500" title="Host" />
                  )}
                </div>
                
                <div className="text-sm text-gray-500">
                  {speaker.isSpeaking && !speaker.isMuted ? (
                    <span className="text-green-600 font-medium">Speaking</span>
                  ) : speaker.isMuted ? (
                    <span className="text-red-600 font-medium">Muted</span>
                  ) : (
                    <span>Speaker</span>
                  )}
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              {/* Mic Toggle - for current user or host */}
              {(speaker.user.id === currentUserId || isHost) ? (
                <button
                  onClick={() => onToggleMute(speaker.user.id)}
                  className={`p-2 rounded-lg transition-colors ${
                    !speaker.isMuted
                      ? 'bg-green-100 text-green-600 hover:bg-green-200'
                      : 'bg-red-100 text-red-600 hover:bg-red-200'
                  }`}
                  title={speaker.isMuted ? 'Unmute' : 'Mute'}
                >
                  {!speaker.isMuted ? (
                    <Mic className="w-4 h-4" />
                  ) : (
                    <MicOff className="w-4 h-4" />
                  )}
                </button>
              ) : (
                <div className="p-2">
                  {!speaker.isMuted ? (
                    <Mic className="w-4 h-4 text-green-600" />
                  ) : (
                    <MicOff className="w-4 h-4 text-gray-400" />
                  )}
                </div>
              )}

              {/* Host Controls */}
              {isHost && speaker.user.id !== currentUserId && !speaker.isHost && (
                <button
                  onClick={() => onRemoveSpeaker(speaker.user.id)}
                  className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
                  title="Remove speaker"
                >
                  <UserMinus className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Audio Level Indicator */}
            {speaker.isSpeaking && !speaker.isMuted && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex justify-center space-x-1">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="w-1 bg-green-500 rounded-full animate-bounce"
                      style={{
                        height: `${Math.random() * 16 + 8}px`,
                        animationDelay: `${i * 0.1}s`,
                        animationDuration: '0.8s'
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SpeakerPanel;
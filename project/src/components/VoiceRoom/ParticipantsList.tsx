import React from 'react';
import { Crown, Mic, MicOff, Hand, UserPlus } from 'lucide-react';
import { RoomParticipant } from '../../types';

interface ParticipantsListProps {
  participants: RoomParticipant[];
  currentUserId?: string;
  isHost: boolean;
  onPromoteSpeaker: (userId: string) => void;
}

const ParticipantsList: React.FC<ParticipantsListProps> = ({
  participants,
  currentUserId,
  isHost,
  onPromoteSpeaker
}) => {
  // Group participants by role
  const hosts = participants.filter(p => p.isHost);
  const speakers = participants.filter(p => p.isSpeaker && !p.isHost);
  const listeners = participants.filter(p => !p.isSpeaker && !p.isHost);

  const renderParticipant = (participant: RoomParticipant, showPromoteButton = false) => (
    <div
      key={participant.user.id}
      className={`flex items-center justify-between p-3 rounded-lg transition-all duration-200 ${
        participant.user.id === currentUserId
          ? 'bg-purple-50 border border-purple-200'
          : 'bg-gray-50 hover:bg-gray-100'
      }`}
    >
      <div className="flex items-center space-x-3">
        <div className={`relative w-10 h-10 rounded-full flex items-center justify-center text-white font-medium ${
          participant.isSpeaking && !participant.isMuted
            ? 'bg-green-500'
            : participant.isHost
            ? 'bg-yellow-500'
            : participant.isSpeaker
            ? 'bg-purple-500'
            : 'bg-gray-400'
        }`}>
          {participant.user.username.slice(0, 2).toUpperCase()}
          
          {/* Speaking animation */}
          {participant.isSpeaking && !participant.isMuted && (
            <div className="absolute -inset-1 rounded-full border-2 border-green-400 animate-ping"></div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <span className={`font-medium truncate ${
              participant.user.id === currentUserId ? 'text-purple-600' : 'text-gray-800'
            }`}>
              {participant.user.username}
              {participant.user.id === currentUserId && ' (You)'}
            </span>
            
            {participant.isHost && (
              <Crown className="w-4 h-4 text-yellow-500" title="Host" />
            )}
          </div>
          
          <div className="flex items-center space-x-2 text-sm">
            {participant.isSpeaking && !participant.isMuted ? (
              <span className="text-green-600 font-medium flex items-center space-x-1">
                <Mic className="w-3 h-3" />
                <span>Speaking</span>
              </span>
            ) : participant.isMuted && participant.isSpeaker ? (
              <span className="text-red-600 flex items-center space-x-1">
                <MicOff className="w-3 h-3" />
                <span>Muted</span>
              </span>
            ) : participant.isSpeaker ? (
              <span className="text-purple-600 flex items-center space-x-1">
                <Mic className="w-3 h-3" />
                <span>Speaker</span>
              </span>
            ) : participant.isRequestingToSpeak ? (
              <span className="text-orange-600 flex items-center space-x-1">
                <Hand className="w-3 h-3" />
                <span>Requesting to speak</span>
              </span>
            ) : (
              <span className="text-gray-500">Listening</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        {/* Mute/Unmute button - for current user or host */}
        {(participant.user.id === currentUserId || isHost) && participant.isSpeaker && (
          <button
            onClick={() => onToggleMute(participant.user.id)}
            className={`p-2 rounded-lg transition-colors ${
              participant.isMuted
                ? 'text-red-600 hover:bg-red-100'
                : 'text-green-600 hover:bg-green-100'
            }`}
            title={participant.isMuted ? 'Unmute' : 'Mute'}
          >
            {participant.isMuted ? (
              <MicOff className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>
        )}

        {/* Promote button for hosts */}
        {showPromoteButton && isHost && participant.user.id !== currentUserId && (
          <button
            onClick={() => onPromoteSpeaker(participant.user.id)}
            className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
            title="Promote to speaker"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Participants ({participants.length})
      </h3>

      <div className="space-y-6">
        {/* Hosts */}
        {hosts.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-yellow-600 mb-3 flex items-center space-x-2">
              <Crown className="w-4 h-4" />
              <span>Host{hosts.length > 1 ? 's' : ''}</span>
            </h4>
            <div className="space-y-2">
              {hosts.map(host => renderParticipant(host))}
            </div>
          </div>
        )}

        {/* Speakers */}
        {speakers.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-purple-600 mb-3 flex items-center space-x-2">
              <Mic className="w-4 h-4" />
              <span>Speakers ({speakers.length}/5)</span>
            </h4>
            <div className="space-y-2">
              {speakers.map(speaker => renderParticipant(speaker))}
            </div>
          </div>
        )}

        {/* Listeners */}
        {listeners.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-blue-600 mb-3 flex items-center space-x-2">
              <span className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="w-2 h-2 bg-white rounded-full"></span>
              </span>
              <span>Listeners ({listeners.length})</span>
            </h4>
            <div className="space-y-2">
              {listeners.map(listener => renderParticipant(listener, true))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {participants.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>No participants in this room</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParticipantsList;
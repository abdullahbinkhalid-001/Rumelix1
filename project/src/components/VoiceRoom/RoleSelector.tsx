import React from 'react';
import { Mic, Headphones, Users, Volume2, ArrowLeft, X } from 'lucide-react';

interface RoleSelectorProps {
  onSelectRole: (role: 'speaker' | 'listener') => void;
  onClose?: () => void;
  roomName: string;
  currentSpeaker?: string;
  participantCount: number;
  isHost?: boolean;
}

const RoleSelector: React.FC<RoleSelectorProps> = ({
  onSelectRole,
  onClose,
  roomName,
  currentSpeaker,
  participantCount,
  isHost = false
}) => {
  const hasSpeaker = !!currentSpeaker;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Back/Close Button */}
        {onClose && (
          <div className="flex justify-start mb-4">
            <button
              onClick={onClose}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Room</span>
            </button>
          </div>
        )}

        {/* Room Info */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl mb-4 shadow-lg relative">
            <Volume2 className="w-8 h-8 text-white" />
            {/* Logo overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <Mic className="w-6 h-6 text-white opacity-80" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">{roomName}</h1>
          <div className="flex items-center justify-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>{participantCount} participants</span>
            </div>
            {currentSpeaker && (
              <div className="flex items-center space-x-1 text-green-600">
                <Mic className="w-4 h-4" />
                <span>{currentSpeaker} speaking</span>
              </div>
            )}
          </div>
        </div>

        {/* Role Selection */}
        <div className="bg-white rounded-2xl shadow-xl p-6 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              {isHost ? 'Room Settings' : 'How would you like to join?'}
            </h2>
            {onClose && (
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {isHost && (
            <div className="space-y-4 mb-6">
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-yellow-800">Host Controls</h3>
                    <p className="text-sm text-yellow-700">You have full control over this room</p>
                  </div>
                </div>
              </div>
              
              <button
                onClick={onClose}
                className="w-full p-4 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-gray-700 font-medium"
              >
                Return to Room
              </button>
            </div>
          )}

          {!isHost && (
            <>
              {/* Speaker Option */}
              <button
                onClick={() => onSelectRole('speaker')}
                disabled={hasSpeaker}
                className={`w-full p-6 rounded-xl border-2 transition-all duration-200 ${
                  hasSpeaker
                    ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                    : 'border-purple-200 bg-purple-50 hover:border-purple-300 hover:bg-purple-100 hover:shadow-md'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    hasSpeaker ? 'bg-gray-200' : 'bg-purple-600'
                  }`}>
                    <Mic className={`w-6 h-6 ${hasSpeaker ? 'text-gray-400' : 'text-white'}`} />
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className={`font-semibold ${hasSpeaker ? 'text-gray-400' : 'text-gray-800'}`}>
                      Join as Speaker
                    </h3>
                    <p className={`text-sm ${hasSpeaker ? 'text-gray-400' : 'text-gray-600'}`}>
                      {hasSpeaker 
                        ? 'Room already has a speaker'
                        : 'Share your voice with everyone in the room'
                      }
                    </p>
                  </div>
                </div>
                {hasSpeaker && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-500 text-center">
                      Wait for the current speaker to finish or join as a listener
                    </p>
                  </div>
                )}
              </button>

              {/* Listener Option */}
              <button
                onClick={() => onSelectRole('listener')}
                className="w-full p-6 rounded-xl border-2 border-blue-200 bg-blue-50 hover:border-blue-300 hover:bg-blue-100 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                    <Headphones className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-semibold text-gray-800">Join as Listener</h3>
                    <p className="text-sm text-gray-600">
                      Listen to the conversation and engage with others
                    </p>
                  </div>
                </div>
              </button>
            </>
          )}

          {!isHost && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 text-center">
                You can change your role later from within the room
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoleSelector;
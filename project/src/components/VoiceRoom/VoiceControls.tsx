import React from 'react';
import { Mic, MicOff, Hand, Headphones, Headphones as HeadphonesOff, PhoneOff } from 'lucide-react';
import { VoiceState } from '../../types';

interface VoiceControlsProps {
  voiceState: VoiceState;
  isRequestingToSpeak: boolean;
  isSpeaking: boolean;
  onToggleMute: () => void;
  onToggleDeafen: () => void;
  onRequestToSpeak: () => void;
  onStopSpeaking: () => void;
  onLeaveRoom: () => void;
}

const VoiceControls: React.FC<VoiceControlsProps> = ({
  voiceState,
  isRequestingToSpeak,
  isSpeaking,
  onToggleMute,
  onToggleDeafen,
  onRequestToSpeak,
  onStopSpeaking,
  onLeaveRoom
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Voice Controls</h3>
      
      {/* Primary Controls */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {/* Microphone */}
        <button
          onClick={onToggleMute}
          className={`flex flex-col items-center justify-center p-4 rounded-lg transition-all duration-200 ${
            voiceState.isMuted
              ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
              : 'bg-green-50 text-green-600 border border-green-200 hover:bg-green-100'
          }`}
        >
          {voiceState.isMuted ? (
            <MicOff className="w-6 h-6 mb-2" />
          ) : (
            <Mic className="w-6 h-6 mb-2" />
          )}
          <span className="text-sm font-medium">
            {voiceState.isMuted ? 'Unmute' : 'Mute'}
          </span>
        </button>

        {/* Headphones */}
        <button
          onClick={onToggleDeafen}
          className={`flex flex-col items-center justify-center p-4 rounded-lg transition-all duration-200 ${
            voiceState.isDeafened
              ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
              : 'bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100'
          }`}
        >
          {voiceState.isDeafened ? (
            <HeadphonesOff className="w-6 h-6 mb-2" />
          ) : (
            <Headphones className="w-6 h-6 mb-2" />
          )}
          <span className="text-sm font-medium">
            {voiceState.isDeafened ? 'Undeafen' : 'Deafen'}
          </span>
        </button>
      </div>

      {/* Speaking Controls */}
      <div className="space-y-3 mb-6">
        {isSpeaking ? (
          <button
            onClick={onStopSpeaking}
            className="w-full bg-red-500 text-white py-3 px-4 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center space-x-2"
          >
            <MicOff className="w-5 h-5" />
            <span>Stop Speaking</span>
          </button>
        ) : (
          <button
            onClick={onRequestToSpeak}
            disabled={isRequestingToSpeak}
            className={`w-full py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 ${
              isRequestingToSpeak
                ? 'bg-yellow-100 text-yellow-700 border border-yellow-300 cursor-not-allowed'
                : 'bg-purple-600 text-white hover:bg-purple-700'
            }`}
          >
            <Hand className="w-5 h-5" />
            <span>
              {isRequestingToSpeak ? 'Request Sent' : 'Request to Speak'}
            </span>
          </button>
        )}
      </div>

      {/* Audio Level Indicator */}
      {!voiceState.isMuted && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Audio Level</span>
            <span className="text-xs text-gray-500">{Math.round(voiceState.audioLevel)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-150"
              style={{ width: `${voiceState.audioLevel}%` }}
            />
          </div>
        </div>
      )}

      {/* Leave Room */}
      <button
        onClick={onLeaveRoom}
        className="w-full bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2"
      >
        <PhoneOff className="w-5 h-5" />
        <span>Leave Room</span>
      </button>
    </div>
  );
};

export default VoiceControls;
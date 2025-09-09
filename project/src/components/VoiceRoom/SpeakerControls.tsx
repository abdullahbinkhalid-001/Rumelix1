import React from 'react';
import { Mic, MicOff, PhoneOff } from 'lucide-react';

interface SpeakerControlsProps {
  isMuted: boolean;
  audioLevel: number;
  isConnected: boolean;
  onToggleMute: () => void;
  onStopSpeaking: () => void;
  onLeaveRoom: () => void;
}

const SpeakerControls: React.FC<SpeakerControlsProps> = ({
  isMuted,
  audioLevel,
  isConnected,
  onToggleMute,
  onStopSpeaking,
  onLeaveRoom
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center space-x-2">
        <Mic className="w-5 h-5 text-purple-600" />
        <span>Speaker Controls</span>
      </h3>

      {/* Connection Status */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Connection Status</span>
          <div className={`flex items-center space-x-2 ${
            isConnected ? 'text-green-600' : 'text-red-600'
          }`}>
            <div className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            } ${isConnected ? 'animate-pulse' : ''}`} />
            <span className="text-sm font-medium">
              {isConnected ? 'Live' : 'Connecting...'}
            </span>
          </div>
        </div>
      </div>

      {/* Microphone Control */}
      <div className="mb-6">
        <button
          onClick={onToggleMute}
          className={`w-full p-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-3 ${
            isMuted
              ? 'bg-red-50 text-red-600 border-2 border-red-200 hover:bg-red-100'
              : 'bg-green-50 text-green-600 border-2 border-green-200 hover:bg-green-100'
          }`}
        >
          {isMuted ? (
            <MicOff className="w-6 h-6" />
          ) : (
            <Mic className="w-6 h-6" />
          )}
          <span className="font-medium">
            {isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
          </span>
        </button>
      </div>

      {/* Audio Level Indicator */}
      {!isMuted && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Audio Level</span>
            <span className="text-xs text-gray-500">{Math.round(audioLevel)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-green-400 to-green-600 h-3 rounded-full transition-all duration-150 relative"
              style={{ width: `${Math.min(100, audioLevel)}%` }}
            >
              {audioLevel > 0 && (
                <div className="absolute inset-0 bg-white opacity-30 animate-pulse rounded-full" />
              )}
            </div>
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>Quiet</span>
            <span>Loud</span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={onStopSpeaking}
          className="w-full bg-orange-500 text-white py-3 px-4 rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center space-x-2"
        >
          <Settings className="w-5 h-5" />
          <span>Switch to Listener</span>
        </button>

        <button
          onClick={onLeaveRoom}
          className="w-full bg-red-500 text-white py-3 px-4 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center space-x-2"
        >
          <PhoneOff className="w-5 h-5" />
          <span>Leave Room</span>
        </button>
      </div>

      {/* Tips */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="text-sm font-medium text-blue-800 mb-2">Speaker Tips</h4>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Speak clearly and at a moderate pace</li>
          <li>• Keep background noise to a minimum</li>
          <li>• Mute when not speaking to reduce echo</li>
        </ul>
      </div>
    </div>
  );
};

export default SpeakerControls;
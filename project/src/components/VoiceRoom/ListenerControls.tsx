import React from 'react';
import { Hand, PhoneOff, Volume2, Settings } from 'lucide-react';

interface ListenerControlsProps {
  isRequestingToSpeak: boolean;
  maxSpeakersReached: boolean;
  onRequestToSpeak: () => void;
  onLeaveRoom: () => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
}

const ListenerControls: React.FC<ListenerControlsProps> = ({
  isRequestingToSpeak,
  maxSpeakersReached,
  onRequestToSpeak,
  onLeaveRoom,
  volume,
  onVolumeChange
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center space-x-2">
        <Volume2 className="w-5 h-5 text-blue-600" />
        <span>Listener Controls</span>
      </h3>

      {/* Volume Control */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Volume</span>
          <span className="text-xs text-gray-500">{Math.round(volume * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
        />
      </div>

      {/* Request to Speak */}
      <div className="mb-6">
        <button
          onClick={onRequestToSpeak}
          disabled={isRequestingToSpeak || maxSpeakersReached}
          className={`w-full p-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-3 ${
            isRequestingToSpeak || maxSpeakersReached
              ? 'bg-yellow-100 text-yellow-700 border-2 border-yellow-300 cursor-not-allowed'
              : 'bg-purple-50 text-purple-600 border-2 border-purple-200 hover:bg-purple-100'
          }`}
        >
          <Hand className="w-6 h-6" />
          <span className="font-medium">
            {isRequestingToSpeak 
              ? 'Request Sent' 
              : maxSpeakersReached 
              ? 'Max Speakers Reached'
              : 'Request to Speak'
            }
          </span>
        </button>
        
        {isRequestingToSpeak && (
          <p className="text-xs text-yellow-600 text-center mt-2">
            Your request has been sent. Wait for the host to approve.
          </p>
        )}
        
        {maxSpeakersReached && !isRequestingToSpeak && (
          <p className="text-xs text-yellow-600 text-center mt-2">
            Maximum number of speakers (5) reached. Wait for a speaker to finish.
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={onLeaveRoom}
          className="w-full bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2"
        >
          <PhoneOff className="w-5 h-5" />
          <span>Leave Room</span>
        </button>
      </div>

      {/* Listening Tips */}
      <div className="mt-6 p-4 bg-green-50 rounded-lg">
        <h4 className="text-sm font-medium text-green-800 mb-2">Listening Tips</h4>
        <ul className="text-xs text-green-700 space-y-1">
          <li>• Use headphones for better audio quality</li>
          <li>• Adjust volume to your comfort level</li>
          <li>• Request to speak when you want to contribute</li>
        </ul>
      </div>
    </div>
  );
};

export default ListenerControls;
import React from 'react';
import { Lock, Send, X } from 'lucide-react';
import { Room } from '../../types';

interface PrivateRoomJoinDialogProps {
  room: Room | null;
  isOpen: boolean;
  onClose: () => void;
  onSendRequest: () => void;
}

const PrivateRoomJoinDialog: React.FC<PrivateRoomJoinDialogProps> = ({
  room,
  isOpen,
  onClose,
  onSendRequest
}) => {
  if (!isOpen || !room) return null;

  const handleSendRequest = () => {
    onSendRequest();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Lock className="w-5 h-5 text-purple-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Private Room</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              "{room.name}"
            </h3>
            <p className="text-gray-600 mb-4">
              {room.description}
            </p>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Lock className="w-4 h-4 text-orange-600" />
                <span className="text-orange-800 font-medium">Private Room</span>
              </div>
              <p className="text-orange-700 text-sm">
                This room requires permission from the owner to join. 
                Would you like to send a join request?
              </p>
            </div>
          </div>

          {/* Room Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Created by:</span>
              <span className="font-medium text-gray-800">{room.createdBy}</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-gray-600">Participants:</span>
              <span className="font-medium text-gray-800">
                {room.participantCount}/{room.maxParticipants}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-gray-600">Status:</span>
              <span className={`font-medium ${
                room.currentSpeaker ? 'text-green-600' : 'text-gray-600'
              }`}>
                {room.currentSpeaker ? 'Live conversation' : 'Waiting for speakers'}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-100 bg-gray-50">
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleSendRequest}
              className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 px-4 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center space-x-2 font-medium"
            >
              <Send className="w-4 h-4" />
              <span>Send Request</span>
            </button>
          </div>
          
          <p className="text-xs text-gray-500 text-center mt-3">
            The room owner will be notified of your request
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivateRoomJoinDialog;
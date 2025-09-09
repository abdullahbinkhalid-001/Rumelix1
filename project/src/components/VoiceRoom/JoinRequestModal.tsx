import React from 'react';
import { Clock, X, CheckCircle, XCircle } from 'lucide-react';
import { JoinRequest } from '../../types';

interface JoinRequestModalProps {
  request: JoinRequest | null;
  onCancel: () => void;
}

const JoinRequestModal: React.FC<JoinRequestModalProps> = ({ request, onCancel }) => {
  if (!request) return null;

  const getStatusContent = () => {
    switch (request.status) {
      case 'pending':
        return {
          icon: <Clock className="w-8 h-8 text-orange-500" />,
          title: 'Request Sent',
          message: `Your request to join "${request.roomName}" has been sent to the room owner.`,
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          textColor: 'text-orange-800'
        };
      case 'approved':
        return {
          icon: <CheckCircle className="w-8 h-8 text-green-500" />,
          title: 'Request Approved!',
          message: `Your request to join "${request.roomName}" has been approved. Joining room...`,
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-800'
        };
      case 'denied':
        return {
          icon: <XCircle className="w-8 h-8 text-red-500" />,
          title: 'Request Denied',
          message: `Your request to join "${request.roomName}" has been denied by the room owner.`,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800'
        };
      default:
        return null;
    }
  };

  const statusContent = getStatusContent();
  if (!statusContent) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">Private Room Access</h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className={`${statusContent.bgColor} ${statusContent.borderColor} border rounded-lg p-6 text-center`}>
            <div className="flex justify-center mb-4">
              {statusContent.icon}
            </div>
            
            <h3 className={`text-lg font-semibold ${statusContent.textColor} mb-2`}>
              {statusContent.title}
            </h3>
            
            <p className={`${statusContent.textColor} mb-4`}>
              {statusContent.message}
            </p>

            {request.status === 'pending' && (
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                <span>Waiting for approval...</span>
              </div>
            )}

            {request.status === 'denied' && (
              <p className="text-sm text-gray-600">
                You can try joining other public rooms or request access again later.
              </p>
            )}
          </div>

          {/* Request Details */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Room:</span>
              <span className="font-medium text-gray-800">{request.roomName}</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-gray-600">Requested:</span>
              <span className="font-medium text-gray-800">
                {new Date(request.requestedAt).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50">
          {request.status === 'pending' ? (
            <button
              onClick={onCancel}
              className="w-full bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Cancel Request
            </button>
          ) : (
            <button
              onClick={onCancel}
              className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default JoinRequestModal;
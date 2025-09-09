import React from 'react';
import { UserPlus, Check, X, Clock, Lock } from 'lucide-react';
import { JoinRequest } from '../../types';

interface JoinRequestsProps {
  requests: JoinRequest[];
  onApprove: (requestId: string) => void;
  onDeny: (requestId: string) => void;
}

const JoinRequests: React.FC<JoinRequestsProps> = ({
  requests,
  onApprove,
  onDeny
}) => {
  if (requests.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center space-x-2">
        <Lock className="w-5 h-5 text-purple-600" />
        <span>Join Requests ({requests.length})</span>
      </h3>

      <div className="space-y-3">
        {requests.map((request) => (
          <div
            key={request.id}
            className="flex items-center justify-between p-4 bg-purple-50 rounded-lg border border-purple-200"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-purple-600" />
              </div>
              
              <div>
                <p className="font-medium text-gray-800">{request.username}</p>
                <div className="flex items-center space-x-1 text-sm text-gray-500">
                  <Clock className="w-3 h-3" />
                  <span>
                    {new Date(request.requestedAt).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                </div>
                <p className="text-xs text-purple-600">
                  Wants to join private room
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => onApprove(request.id)}
                className="p-2 bg-green-100 text-green-600 hover:bg-green-200 rounded-lg transition-colors"
                title="Approve request"
              >
                <Check className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => onDeny(request.id)}
                className="p-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg transition-colors"
                title="Deny request"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-blue-700 text-sm">
          <strong>Private Room:</strong> Only approved users can join this room. 
          Review each request carefully before approving.
        </p>
      </div>
    </div>
  );
};

export default JoinRequests;
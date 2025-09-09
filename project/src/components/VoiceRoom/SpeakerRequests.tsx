import React from 'react';
import { Hand, Check, X, Clock } from 'lucide-react';
import { SpeakerRequest } from '../../types';

interface SpeakerRequestsProps {
  requests: SpeakerRequest[];
  maxSpeakers: number;
  currentSpeakerCount: number;
  onApprove: (userId: string) => void;
  onDeny: (userId: string) => void;
}

const SpeakerRequests: React.FC<SpeakerRequestsProps> = ({
  requests,
  maxSpeakers,
  currentSpeakerCount,
  onApprove,
  onDeny
}) => {
  const canApproveMore = currentSpeakerCount < maxSpeakers;

  if (requests.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center space-x-2">
        <Hand className="w-5 h-5 text-orange-500" />
        <span>Speaker Requests ({requests.length})</span>
      </h3>

      {!canApproveMore && (
        <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <p className="text-orange-700 text-sm">
            Maximum speakers ({maxSpeakers}) reached. Remove a speaker to approve new requests.
          </p>
        </div>
      )}

      <div className="space-y-3">
        {requests.map((request) => (
          <div
            key={request.userId}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <Hand className="w-5 h-5 text-orange-600" />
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
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => onApprove(request.userId)}
                disabled={!canApproveMore}
                className={`p-2 rounded-lg transition-colors ${
                  canApproveMore
                    ? 'bg-green-100 text-green-600 hover:bg-green-200'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
                title={canApproveMore ? 'Approve request' : 'Maximum speakers reached'}
              >
                <Check className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => onDeny(request.userId)}
                className="p-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg transition-colors"
                title="Deny request"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SpeakerRequests;
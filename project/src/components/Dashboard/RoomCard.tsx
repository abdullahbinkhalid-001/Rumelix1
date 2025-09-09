import React from 'react';
import { Users, Lock, Mic, Calendar, Clock, Radio, Timer } from 'lucide-react';
import { Room } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

interface RoomCardProps {
  room: Room;
  onJoin: (roomId: string) => void;
}

const RoomCard: React.FC<RoomCardProps> = ({ room, onJoin }) => {
  const { t } = useLanguage();
  const isNearCapacity = room.participantCount >= room.maxParticipants * 0.8;
  const isScheduled = room.isScheduled && room.scheduledFor && room.scheduledFor > new Date();
  const canJoin = !isScheduled;

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const handleJoinClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (canJoin) {
      onJoin(room.id);
    }
  };

  return (
    <div 
      className={`bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 p-6 border border-gray-100 group ${
        canJoin 
          ? 'hover:border-purple-200 cursor-pointer' 
          : 'border-orange-200 bg-orange-50 cursor-not-allowed'
      }`}
      onClick={handleJoinClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className={`text-lg font-semibold transition-colors ${
              canJoin 
                ? 'text-gray-800 group-hover:text-purple-600' 
                : 'text-orange-800'
            }`}>
              {room.name}
            </h3>
            {room.isPrivate && (
              <Lock className="w-4 h-4 text-gray-400" />
            )}
            {isScheduled && (
              <Calendar className="w-4 h-4 text-orange-500" />
            )}
          </div>
          <p className="text-gray-600 text-sm line-clamp-2">{room.description}</p>
        </div>
      </div>

      {/* Scheduled Room Info */}
      {isScheduled && room.scheduledFor && (
        <div className="mb-4 p-3 bg-orange-100 border border-orange-200 rounded-lg">
          <div className="flex items-center space-x-2 mb-1">
            <Clock className="w-4 h-4 text-orange-600" />
            <span className="text-sm font-medium text-orange-800">Scheduled Room</span>
          </div>
          <p className="text-xs text-orange-700">
            Starts: {room.scheduledFor.toLocaleString()}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {!isScheduled ? (
            <div className="flex items-center space-x-1 text-gray-500">
              <Users className="w-4 h-4" />
              <span className={`text-sm font-medium ${isNearCapacity ? 'text-orange-500' : ''}`}>
                {room.participantCount}/{room.maxParticipants}
              </span>
            </div>
          ) : (
            <div className="flex items-center space-x-1 text-orange-600">
              <Calendar className="w-4 h-4" />
              <span className="text-sm font-medium">Scheduled</span>
            </div>
          )}
          
          {room.currentSpeaker && !isScheduled && (
            <div className="flex items-center space-x-1 text-green-500">
              <Mic className="w-4 h-4" />
              <span className="text-sm">{t('room.live')}</span>
            </div>
          )}
          
          {room.isRecording && !isScheduled && (
            <div className="flex items-center space-x-1 text-red-500">
              <Radio className="w-4 h-4 animate-pulse" />
              <span className="text-sm font-medium">Recording</span>
            </div>
          )}
        </div>

        <div className="text-xs text-gray-400">
          {t('room.by')} {room.createdBy}
        </div>
      </div>

      {/* Room Duration and Recording Info */}
      {!isScheduled && room.startedAt && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-1">
              <Timer className="w-3 h-3" />
              <span>Duration: {formatDuration(room.duration || 0)}</span>
            </div>
            {room.isRecording && room.recordingStartedAt && (
              <div className="flex items-center space-x-1 text-red-500">
                <Radio className="w-3 h-3" />
                <span>Recording for {formatDuration(Math.floor((Date.now() - new Date(room.recordingStartedAt).getTime()) / (1000 * 60)))}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {room.currentSpeaker && !isScheduled && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">
              <span className="font-medium">{room.currentSpeaker}</span> {t('room.speaking')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomCard;
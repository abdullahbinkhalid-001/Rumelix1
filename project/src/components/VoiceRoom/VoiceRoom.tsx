import React, { useEffect } from 'react';
import { ArrowLeft, Users, Mic, Settings, Crown, Radio, Timer, Square, StopCircle } from 'lucide-react';
import { useRoom } from '../../contexts/RoomContext';
import { useAuth } from '../../contexts/AuthContext';
import { useWebRTC } from '../../hooks/useWebRTC.ts';
import JoinRequests from './JoinRequests';
import ParticipantsList from './ParticipantsList';
import ListenerControls from './ListenerControls';
import RoleSelector from './RoleSelector';
import SpeakerPanel from './SpeakerPanel';
import SpeakerRequests from './SpeakerRequests';

const VoiceRoom: React.FC = () => {
  const { user } = useAuth();
  const {
    currentRoom,
    participants,
    voiceState,
    userRole,
    speakerRequests,
    joinRequests,
    roomSettings,
    isJoining,
    leaveRoom,
    requestSpeakerRole,
    stopSpeaking,
    toggleMute,
    toggleDeafen,
    switchRole,
    approveSpeakerRequest,
    denySpeakerRequest,
    removeSpeaker,
    approveJoinRequest,
    denyJoinRequest,
    promoteSpeaker,
    toggleParticipantMute,
    toggleRecording,
    getRoomDuration,
    endRoom: endRoomFunction,
    autoRecordingEnabled,
    audioRecording
  } = useRoom();

  const [volume, setVolume] = React.useState(1);
  const [showRoleSelector, setShowRoleSelector] = React.useState(false);
  const [currentDuration, setCurrentDuration] = React.useState(0);

  // Update duration every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDuration(getRoomDuration());
    }, 60000); // Update every minute

    // Initial update
    setCurrentDuration(getRoomDuration());

    return () => clearInterval(interval);
  }, [getRoomDuration]);

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const formatRecordingDuration = (): string => {
    if (!currentRoom?.recordingStartedAt) return '0m';
    const now = new Date();
    const startTime = new Date(currentRoom.recordingStartedAt);
    const durationMs = now.getTime() - startTime.getTime();
    const minutes = Math.floor(durationMs / (1000 * 60));
    return formatDuration(minutes);
  };

  const currentParticipant = participants.find(p => p.user.id === user?.id);
  const isHost = currentParticipant?.isHost || false;
  const isSpeaker = currentParticipant?.isSpeaker || false;
  const isListener = userRole?.type === 'listener';
  
  // Get speakers and current speaker info
  const speakers = participants.filter(p => p.isSpeaker || p.isHost);
  const activeSpeakers = speakers.filter(p => p.isSpeaking);
  const maxSpeakersReached = speakers.length >= roomSettings.maxSpeakers;

  const {
    localStream,
    remoteStreams,
    isConnected,
    hasPermission,
    audioLevel,
    error,
    toggleMicrophone,
    cleanup
  } = useWebRTC(currentRoom?.id || '', user, isSpeaker);

  const remoteStreamArray = Array.from(remoteStreams.entries());

  // Update voice state with WebRTC data
  useEffect(() => {
    // Update audio level in voice state
    // This would be handled by the WebRTC hook
  }, [audioLevel]);

  // Handle microphone toggle
  const handleToggleMute = () => {
    if (user) {
      toggleParticipantMute(user.id);
    }
    toggleMicrophone(!voiceState.isMuted);
  };

  // Handle role switching
  const handleSwitchRole = () => {
    if (isSpeaker && !isHost) {
      switchRole('listener');
    } else {
      // Check if room has reached max speakers
      if (!maxSpeakersReached) {
        switchRole('speaker');
      }
    }
  };

  // Handle speaker mic toggle
  const handleSpeakerMicToggle = (speakerId: string) => {
    if (speakerId === user?.id) {
      handleToggleMute();
    }
  };

  const handleEndRoom = async () => {
    if (!isHost || !currentRoom) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to end "${currentRoom.name}"? This will:\n\n` +
      '• End the room for all participants\n' +
      '• Save any ongoing recording to your storage\n' +
      '• Redirect everyone to the homepage\n\n' +
      'This action cannot be undone.'
    );
    
    if (confirmed) {
      try {
        await endRoomFunction();
        // Room context will handle cleanup and redirect
      } catch (error) {
        console.error('Failed to end room:', error);
        alert('Failed to end room. Please try again.');
      }
    }
  };

  if (!currentRoom) {
    return null;
  }

  if (isJoining) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Joining room...</p>
        </div>
      </div>
    );
  }

  if (showRoleSelector) {
    return (
      <RoleSelector
        onSelectRole={(role) => {
          switchRole(role);
          setShowRoleSelector(false);
        }}
        onClose={() => setShowRoleSelector(false)}
        roomName={currentRoom.name}
        currentSpeaker={activeSpeakers[0]?.user.username}
        participantCount={participants.length}
        isHost={isHost}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={leaveRoom}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              
              <div>
                <h1 className="text-xl font-bold text-gray-800">{currentRoom.name}</h1>
                <p className="text-sm text-gray-600">{currentRoom.description}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-gray-600">
                <Users className="w-5 h-5" />
                <span className="font-medium">{participants.length}</span>
              </div>

              {/* Room Duration */}
              <div className="flex items-center space-x-2 text-gray-600">
                <Timer className="w-5 h-5" />
                <span className="font-medium">{formatDuration(currentDuration)}</span>
              </div>

              {/* Recording Status */}
              {currentRoom.isRecording && (
                <div className="flex items-center space-x-2 bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">
                  <Radio className="w-4 h-4 animate-pulse" />
                  <span className="font-medium">Recording ({formatRecordingDuration()})</span>
                </div>
              )}

              {/* Auto-Recording Status */}
              {audioRecording.isRecording && (
                <div className="flex items-center space-x-2 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                  <Radio className="w-4 h-4 animate-pulse" />
                  <span className="font-medium">
                    Auto-Recording ({Math.floor(audioRecording.recordingDuration / 60)}:
                    {(audioRecording.recordingDuration % 60).toString().padStart(2, '0')})
                  </span>
                </div>
              )}

              {/* Upload Status */}
              {audioRecording.isUploading && (
                <div className="flex items-center space-x-2 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm">
                  <div className="w-4 h-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="font-medium">Saving Recording...</span>
                </div>
              )}

              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                isHost
                  ? 'bg-yellow-100 text-yellow-700'
                  : isSpeaker 
                  ? 'bg-purple-100 text-purple-700'
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {isHost ? 'Host' : isSpeaker ? 'Speaker' : 'Listener'}
              </div>

              {!isHost && (
                <button
                  onClick={() => setShowRoleSelector(true)}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Switch role"
                >
                  <Settings className="w-5 h-5" />
                </button>
              )}

              {isHost && (
                <button
                  onClick={() => setShowRoleSelector(true)}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Room settings"
                >
                  <Settings className="w-5 h-5" />
                </button>
              )}

              {/* Recording Control for Host */}
              {isHost && (
                <button
                  onClick={toggleRecording}
                  className={`p-2 rounded-lg transition-colors ${
                    currentRoom.isRecording
                      ? 'text-red-600 hover:bg-red-100'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                  title={currentRoom.isRecording ? 'Stop recording' : 'Start recording'}
                >
                  {currentRoom.isRecording ? (
                    <Square className="w-5 h-5" />
                  ) : (
                    <Radio className="w-5 h-5" />
                  )}
                </button>
              )}

              {/* End Room Button for Host */}
              {isHost && (
                <button
                  onClick={handleEndRoom}
                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                  title="End room"
                >
                  <StopCircle className="w-5 h-5" />
                </button>
              )}

              {activeSpeakers.length > 0 && (
                <div className="flex items-center space-x-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                  <Mic className="w-4 h-4" />
                  <span className="font-medium">
                    {activeSpeakers.length === 1 
                      ? `${activeSpeakers[0].user.username} is speaking`
                      : `${activeSpeakers.length} people speaking`
                    }
                  </span>
                </div>
              )}
              
              {audioRecording.isRecording && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-blue-600 font-medium flex items-center space-x-1">
                    <Radio className="w-3 h-3 animate-pulse" />
                    <span>Auto-Recording</span>
                  </span>
                  <span className="text-blue-600 font-medium">
                    {Math.floor(audioRecording.recordingDuration / 60)}:
                    {(audioRecording.recordingDuration % 60).toString().padStart(2, '0')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Speaker Panel */}
          <SpeakerPanel
            speakers={speakers}
            currentUserId={user?.id}
            isHost={isHost}
            onToggleMute={handleSpeakerMicToggle}
            onRemoveSpeaker={removeSpeaker}
          />

          {/* Host Controls - Speaker Requests */}
          {isHost && (
            <SpeakerRequests
              requests={speakerRequests}
              maxSpeakers={roomSettings.maxSpeakers}
              currentSpeakerCount={speakers.length}
              onApprove={approveSpeakerRequest}
              onDeny={denySpeakerRequest}
            />
          )}

          {/* Host Controls - Join Requests for Private Rooms */}
          {isHost && currentRoom.isPrivate && (
            <JoinRequests
              requests={joinRequests}
              onApprove={approveJoinRequest}
              onDeny={denyJoinRequest}
            />
          )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Main Area */}
          <div className="space-y-6">
            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {/* Auto-Recording Error */}
            {audioRecording.error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Radio className="w-4 h-4 text-red-600" />
                  <span className="font-medium text-red-600">Recording Error</span>
                </div>
                <p className="text-red-600 text-sm">{audioRecording.error}</p>
              </div>
            )}

            {/* Room Activity */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              {activeSpeakers.length > 0 ? (
                <div className="text-center">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                      {activeSpeakers.length === 1 
                        ? `${activeSpeakers[0].user.username} is speaking`
                        : `${activeSpeakers.length} people are speaking`
                      }
                    </h2>
                    <p className="text-green-600 font-medium">Live conversation in progress</p>
                  </div>
                  
                  {/* Voice Waveform Animation */}
                  <div className="flex justify-center space-x-1 mb-6" key={Math.random()}>
                    {[...Array(8)].map((_, i) => (
                      <div
                        key={i}
                        className="w-2 bg-green-500 rounded-full animate-bounce"
                        style={{
                          height: `${Math.random() * 40 + 20}px`,
                          animationDelay: `${i * 0.1}s`,
                          animationDuration: '0.8s'
                        }}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Mic className="w-8 h-8 text-gray-400" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-800 mb-2">Room is quiet</h2>
                  <p className="text-gray-600">
                    {isHost 
                      ? 'Start speaking or promote someone to speaker'
                      : isSpeaker 
                      ? 'Unmute your microphone to start speaking'
                      : 'Request to speak to join the conversation'
                    }
                  </p>
                </div>
              )}
            </div>

            {/* Room Info */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">About this room</h3>
              <p className="text-gray-600 mb-4">{currentRoom.description}</p>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Created by {currentRoom.createdBy}</span>
                  <span>{new Date(currentRoom.createdAt).toLocaleDateString()}</span>
                </div>
                
                {currentRoom.startedAt && (
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Started at</span>
                    <span>{new Date(currentRoom.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                )}
                
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Duration</span>
                  <span>{formatDuration(currentDuration)}</span>
                </div>
                
                {currentRoom.isRecording && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-red-600 font-medium flex items-center space-x-1">
                      <Radio className="w-3 h-3 animate-pulse" />
                      <span>Recording</span>
                    </span>
                    <span className="text-red-600 font-medium">{formatRecordingDuration()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Listener Controls */}
            {!isSpeaker && !isHost && (
              <ListenerControls
                isRequestingToSpeak={currentParticipant?.isRequestingToSpeak || false}
                maxSpeakersReached={maxSpeakersReached}
                onRequestToSpeak={requestSpeakerRole}
                onLeaveRoom={leaveRoom}
                volume={volume}
                onVolumeChange={setVolume}
              />
            )}

            {/* Participants List */}
            <ParticipantsList
              participants={participants}
              currentUserId={user?.id}
              isHost={isHost}
              onPromoteSpeaker={promoteSpeaker}
            />
          </div>
        </div>
        </div>
      </main>
    </div>
  );
};

export default VoiceRoom;
export interface User {
  id: string;
  username: string;
  avatar?: string;
  isOnline: boolean;
  bio?: string;
  voiceBio?: string; // URL or blob for voice bio
}

export interface Room {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  createdAt: Date;
  startedAt?: Date;
  endedAt?: Date;
  scheduledFor?: Date;
  isScheduled: boolean;
  participantCount: number;
  currentSpeaker?: string;
  isPrivate: boolean;
  maxParticipants: number;
  isRecording: boolean;
  recordingStartedAt?: Date;
  duration?: number; // in minutes
  recordingUrl?: string;
  status: 'active' | 'ended';
}

export interface RoomParticipant {
  user: User;
  isSpeaking: boolean;
  isMuted: boolean;
  isRequestingToSpeak: boolean;
  joinedAt: Date;
  isModerator: boolean;
  isHost: boolean;
  isSpeaker: boolean;
  speakerRequestedAt?: Date;
}

export interface VoiceState {
  isMuted: boolean;
  isDeafened: boolean;
  audioLevel: number;
  isConnected: boolean;
  hasPermission: boolean;
}

export interface AudioStream {
  id: string;
  userId: string;
  stream: MediaStream;
}

export interface RoomRole {
  type: 'speaker' | 'listener';
  canSpeak: boolean;
}

export interface SpeakerRequest {
  userId: string;
  username: string;
  requestedAt: Date;
}

export interface JoinRequest {
  id: string;
  userId: string;
  username: string;
  roomId: string;
  roomName: string;
  requestedAt: Date;
  status: 'pending' | 'approved' | 'denied';
}

export interface RoomSettings {
  maxSpeakers: number;
  requireApproval: boolean;
}
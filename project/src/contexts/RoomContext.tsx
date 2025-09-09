import React, { createContext, useContext, useState, useEffect } from 'react';
import { useCallback } from 'react';
import { Room, RoomParticipant, VoiceState, RoomRole, SpeakerRequest, RoomSettings, JoinRequest } from '../types';
import { useAuth } from './AuthContext';
import { useAudioRecording } from '../hooks/useAudioRecording';
import { endRoom as endRoomService } from '../services/supabase/rooms';
import { uploadRoomRecordingToRecordings } from '../services/supabase/storage';

interface RoomContextType {
  rooms: Room[];
  currentRoom: Room | null;
  participants: RoomParticipant[];
  voiceState: VoiceState;
  userRole: RoomRole | null;
  isJoining: boolean;
  speakerRequests: SpeakerRequest[];
  roomSettings: RoomSettings;
  joinRequests: JoinRequest[];
  pendingJoinRequest: JoinRequest | null;
  createRoom: (name: string, description: string, isPrivate: boolean) => void;
  joinRoom: (roomId: string, role: 'speaker' | 'listener') => void;
  leaveRoom: () => void;
  requestToSpeak: () => void;
  stopSpeaking: () => void;
  toggleMute: () => void;
  toggleDeafen: () => void;
  refreshRooms: () => void;
  switchRole: (newRole: 'speaker' | 'listener') => void;
  requestSpeakerRole: () => void;
  approveSpeakerRequest: (userId: string) => void;
  denySpeakerRequest: (userId: string) => void;
  removeSpeaker: (userId: string) => void;
  promoteSpeaker: (userId: string) => void;
  toggleParticipantMute: (userId: string) => void;
  setParticipantMute: (userId: string, muted: boolean) => void;
  requestToJoinPrivateRoom: (roomId: string, role: 'speaker' | 'listener') => void;
  approveJoinRequest: (requestId: string) => void;
  denyJoinRequest: (requestId: string) => void;
  cancelJoinRequest: () => void;
  toggleRecording: () => void;
  getRoomDuration: () => number;
  endRoom: () => Promise<void>;
  autoRecordingEnabled: boolean;
  setAutoRecordingEnabled: (enabled: boolean) => void;
  audioRecording: {
    isRecording: boolean;
    recordingDuration: number;
    error: string | null;
    isUploading: boolean;
    startRecording: () => void;
    stopRecording: () => void;
    cleanup: () => void;
  };
}

const RoomContext = createContext<RoomContextType | undefined>(undefined);

export const useRoom = () => {
  const context = useContext(RoomContext);
  if (context === undefined) {
    throw new Error('useRoom must be used within a RoomProvider');
  }
  return context;
};

export const RoomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [participants, setParticipants] = useState<RoomParticipant[]>([]);
  const [voiceState, setVoiceState] = useState<VoiceState>({
    isMuted: false,
    isDeafened: false,
    audioLevel: 0,
    isConnected: false,
    hasPermission: false
  });
  const [userRole, setUserRole] = useState<RoomRole | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [speakerRequests, setSpeakerRequests] = useState<SpeakerRequest[]>([]);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [pendingJoinRequest, setPendingJoinRequest] = useState<JoinRequest | null>(null);
  const [roomSettings] = useState<RoomSettings>({
    maxSpeakers: 5,
    requireApproval: true
  });
  const [autoRecordingEnabled, setAutoRecordingEnabled] = useState(true); // User preference

  // Audio recording hook
  const audioRecording = useAudioRecording(
    currentRoom?.id || '',
    currentRoom?.name || ''
  );

  // Initialize rooms data
  const initializeRooms = useCallback(() => {
    const mockRooms: Room[] = [
      {
        id: '1',
        name: 'Tech Talk',
        description: 'Discussing the latest in technology',
        createdBy: 'techguru',
        createdAt: new Date(),
        isScheduled: false,
        participantCount: 18,
        currentSpeaker: 'alice_dev',
        isPrivate: false,
        maxParticipants: 50,
        isRecording: true,
        recordingStartedAt: new Date(Date.now() - 45 * 60 * 1000), // Started 45 minutes ago
        startedAt: new Date(Date.now() - 45 * 60 * 1000),
        duration: 45
      },
      {
        id: '2',
        name: 'Music & Chill',
        description: 'Share your favorite tunes and chat',
        createdBy: 'musiclover',
        createdAt: new Date(),
        isScheduled: false,
        participantCount: 15,
        isPrivate: false,
        maxParticipants: 25,
        isRecording: false,
        startedAt: new Date(Date.now() - 30 * 60 * 1000), // Started 30 minutes ago
        duration: 30
      },
      {
        id: '3',
        name: 'Book Club',
        description: 'Monthly book discussions',
        createdBy: 'bookworm',
        createdAt: new Date(),
        isScheduled: false,
        participantCount: 16,
        isPrivate: true,
        maxParticipants: 15,
        isRecording: true,
        recordingStartedAt: new Date(Date.now() - 20 * 60 * 1000), // Started recording 20 minutes ago
        startedAt: new Date(Date.now() - 25 * 60 * 1000), // Room started 25 minutes ago
        duration: 25
      },
      {
        id: '4',
        name: 'Psychology Corner',
        description: 'Exploring the human mind and behavior',
        createdBy: 'dr_mindful',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        isScheduled: false,
        participantCount: 19,
        currentSpeaker: 'cognitive_sarah',
        isPrivate: false,
        maxParticipants: 30,
        isRecording: false,
        startedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        duration: 120
      },
      {
        id: '5',
        name: 'Startup Hustle',
        description: 'Entrepreneurship, funding, and building businesses',
        createdBy: 'venture_mike',
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        isScheduled: false,
        participantCount: 17,
        currentSpeaker: 'founder_alex',
        isPrivate: false,
        maxParticipants: 40,
        isRecording: true,
        recordingStartedAt: new Date(Date.now() - 3.5 * 60 * 60 * 1000), // Started recording 3.5 hours ago
        startedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
        duration: 240
      },
      {
        id: '6',
        name: 'Fitness & Wellness',
        description: 'Health tips, workout routines, and mental wellness',
        createdBy: 'coach_jenny',
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
        isScheduled: false,
        participantCount: 20,
        currentSpeaker: 'trainer_bob',
        isPrivate: false,
        maxParticipants: 35,
        isRecording: false,
        startedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
        duration: 60
      },
      {
        id: '7',
        name: 'Creative Writers',
        description: 'Share stories, poetry, and writing techniques',
        createdBy: 'wordsmith_anna',
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
        isScheduled: false,
        participantCount: 15,
        isPrivate: false,
        maxParticipants: 25,
        isRecording: true,
        recordingStartedAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000), // Started recording 2.5 hours ago
        startedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
        duration: 180
      },
      {
        id: '8',
        name: 'Investment Talk',
        description: 'Stocks, crypto, real estate, and financial planning',
        createdBy: 'investor_raj',
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        isScheduled: false,
        participantCount: 18,
        currentSpeaker: 'crypto_emma',
        isPrivate: false,
        maxParticipants: 45,
        isRecording: false,
        startedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
        duration: 360
      },
      {
        id: '9',
        name: 'Language Exchange',
        description: 'Practice languages with native speakers worldwide',
        createdBy: 'polyglot_maria',
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
        isScheduled: false,
        participantCount: 16,
        currentSpeaker: 'spanish_carlos',
        isPrivate: false,
        maxParticipants: 30,
        isRecording: true,
        recordingStartedAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // Started recording 4 hours ago
        startedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
        duration: 300
      },
      {
        id: '10',
        name: 'Gaming Lounge',
        description: 'Latest games, reviews, and gaming culture',
        createdBy: 'gamer_kyle',
        createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        isScheduled: false,
        participantCount: 19,
        currentSpeaker: 'streamer_zoe',
        isPrivate: false,
        maxParticipants: 50,
        isRecording: false,
        startedAt: new Date(Date.now() - 30 * 60 * 1000),
        duration: 30
      },
      {
        id: '11',
        name: 'Philosophy Café',
        description: 'Deep discussions about life, ethics, and existence',
        createdBy: 'philosopher_david',
        createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000), // 7 hours ago
        isScheduled: false,
        participantCount: 17,
        isPrivate: false,
        maxParticipants: 25,
        isRecording: false,
        startedAt: new Date(Date.now() - 7 * 60 * 60 * 1000),
        duration: 420
      },
      {
        id: '12',
        name: 'Travel Stories',
        description: 'Share adventures and travel tips from around the world',
        createdBy: 'nomad_lisa',
        createdAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000), // 2.5 hours ago
        isScheduled: false,
        participantCount: 20,
        currentSpeaker: 'backpacker_tom',
        isPrivate: false,
        maxParticipants: 35,
        isRecording: true,
        recordingStartedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // Started recording 2 hours ago
        startedAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000),
        duration: 150
      },
      {
        id: '13',
        name: 'Climate Action',
        description: 'Environmental issues and sustainable living solutions',
        createdBy: 'eco_warrior',
        createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
        isScheduled: false,
        participantCount: 15,
        currentSpeaker: 'green_activist',
        isPrivate: false,
        maxParticipants: 40,
        isRecording: false,
        startedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
        duration: 480
      }
    ];
    
    // Add some scheduled rooms for demonstration
    const scheduledRooms: Room[] = [
      {
        id: 'scheduled-1',
        name: 'Weekly Tech Meetup',
        description: 'Join us every Friday for the latest tech discussions and networking',
        createdBy: 'tech_organizer',
        createdAt: new Date(),
        scheduledFor: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        isScheduled: true,
        participantCount: 0,
        isPrivate: false,
        maxParticipants: 100,
        isRecording: false
      },
      {
        id: 'scheduled-2',
        name: 'Morning Meditation',
        description: 'Start your day with guided meditation and mindfulness',
        createdBy: 'zen_master',
        createdAt: new Date(),
        scheduledFor: new Date(Date.now() + 12 * 60 * 60 * 1000), // 12 hours from now
        isScheduled: true,
        participantCount: 0,
        isPrivate: false,
        maxParticipants: 50,
        isRecording: false
      }
    ];
    
    mockRooms.push(...scheduledRooms);
    setRooms(mockRooms);
  }, []);

  // Initialize rooms on mount
  useEffect(() => {
    initializeRooms();
  }, [initializeRooms]);

  const createRoom = (name: string, description: string, isPrivate: boolean, scheduledFor?: Date) => {
    if (!user) return;
    
    const now = new Date();
    const isScheduled = scheduledFor ? scheduledFor > now : false;
    
    const newRoom: Room = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      description,
      createdBy: user.username,
      createdAt: new Date(),
      scheduledFor,
      isScheduled,
      participantCount: 1,
      isPrivate,
      maxParticipants: 50,
      isRecording: false,
      startedAt: isScheduled ? undefined : new Date(),
      duration: 0
    };
    
    setRooms(prev => [newRoom, ...prev]);
    
    // Only join immediately if not scheduled or if scheduled time has passed
    if (!isScheduled) {
      setCurrentRoom(newRoom);
      setUserRole({ type: 'speaker', canSpeak: true });
      
      // Add user as host and speaker
      const newParticipant: RoomParticipant = {
        user,
        isSpeaking: true,
        isMuted: false,
        isRequestingToSpeak: false,
        joinedAt: new Date(),
        isModerator: true,
        isHost: true,
        isSpeaker: true
      };
      setParticipants([newParticipant]);
    }
  };

  const joinRoom = (roomId: string, role: 'speaker' | 'listener') => {
    if (!user) return;
    
    const room = rooms.find(r => r.id === roomId);
    if (!room) {
      console.error('Room not found:', roomId);
      return;
    }
    
    // Check if room is scheduled for future
    if (room.isScheduled && room.scheduledFor && room.scheduledFor > new Date()) {
      return;
    }
    
    // Check if room is private and user is not the owner
    if (room.isPrivate && room.createdBy !== user.username) {
      requestToJoinPrivateRoom(roomId, role);
      return;
    }
    
    setIsJoining(true);
    
    setCurrentRoom(room);
    setUserRole({ type: role, canSpeak: role === 'speaker' });

    // Start auto-recording if enabled and user is host
    if (autoRecordingEnabled && room.createdBy === user.username) {
      setTimeout(() => {
        audioRecording.startRecording();
      }, 2000); // Small delay to ensure room is fully loaded
    }
    
    // Mock participants with roles
    // Generate diverse participants based on room topic
    const generateParticipants = (roomId: string, roomCreator: string, participantCount: number) => {
        const participantPools = {
          '1': ['techguru', 'alice_dev', 'code_ninja', 'react_master', 'js_wizard', 'python_pro', 'data_scientist', 'ai_researcher', 'blockchain_dev', 'mobile_expert', 'devops_guru', 'security_expert', 'frontend_ace', 'backend_boss', 'fullstack_hero', 'startup_cto', 'tech_lead', 'senior_dev'],
          '2': ['musiclover', 'dj_beats', 'guitar_hero', 'piano_keys', 'vocal_coach', 'music_producer', 'sound_engineer', 'indie_artist', 'classical_fan', 'jazz_enthusiast', 'rock_legend', 'pop_star', 'composer_max', 'drummer_sam', 'bassist_joe', 'violinist_emma', 'opera_singer', 'music_critic'],
          '3': ['bookworm', 'novel_reader', 'poetry_lover', 'sci_fi_fan', 'mystery_solver', 'romance_reader', 'history_buff', 'biography_fan', 'fantasy_geek', 'classic_lit', 'modern_fiction', 'non_fiction', 'book_reviewer', 'library_queen', 'author_wannabe', 'literary_critic', 'book_blogger', 'reading_coach'],
          '4': ['dr_mindful', 'cognitive_sarah', 'therapy_tom', 'psych_student', 'behavior_expert', 'mental_health', 'counselor_kim', 'research_prof', 'social_psych', 'neuro_nerd', 'child_psych', 'clinical_doc', 'wellness_coach', 'mindfulness_guru', 'trauma_specialist', 'addiction_counselor', 'family_therapist', 'group_facilitator'],
          '5': ['venture_mike', 'founder_alex', 'startup_sam', 'investor_jane', 'business_dev', 'growth_hacker', 'product_manager', 'sales_ninja', 'marketing_maven', 'ceo_wannabe', 'angel_investor', 'serial_entrepreneur', 'business_coach', 'strategy_consultant', 'innovation_lead', 'venture_partner', 'startup_mentor', 'pitch_expert'],
          '6': ['coach_jenny', 'trainer_bob', 'fitness_guru', 'yoga_master', 'nutrition_expert', 'wellness_coach', 'marathon_runner', 'gym_owner', 'personal_trainer', 'pilates_pro', 'crossfit_coach', 'sports_therapist', 'health_blogger', 'mindful_eater', 'strength_coach', 'cardio_queen', 'flexibility_expert', 'recovery_specialist'],
          '7': ['wordsmith_anna', 'poet_laureate', 'novelist_nick', 'short_story', 'creative_writer', 'screenplay_sam', 'editor_emma', 'publisher_paul', 'literary_agent', 'writing_coach', 'grammar_guru', 'story_teller', 'flash_fiction', 'memoir_writer', 'fantasy_author', 'romance_novelist', 'mystery_writer', 'sci_fi_scribe'],
          '8': ['investor_raj', 'crypto_emma', 'stock_trader', 'real_estate', 'portfolio_manager', 'financial_advisor', 'wealth_builder', 'day_trader', 'value_investor', 'growth_investor', 'dividend_king', 'options_trader', 'forex_expert', 'commodity_trader', 'hedge_fund', 'private_equity', 'venture_capital', 'financial_planner'],
          '9': ['polyglot_maria', 'spanish_carlos', 'french_pierre', 'german_hans', 'italian_sofia', 'japanese_yuki', 'chinese_wei', 'korean_min', 'arabic_omar', 'russian_ivan', 'portuguese_ana', 'dutch_lars', 'swedish_erik', 'language_teacher', 'translator_pro', 'interpreter_ace', 'linguistics_prof', 'culture_expert'],
          '10': ['gamer_kyle', 'streamer_zoe', 'esports_pro', 'game_dev', 'twitch_star', 'youtube_gamer', 'fps_master', 'rpg_lover', 'strategy_king', 'indie_gamer', 'retro_gamer', 'mobile_gamer', 'vr_enthusiast', 'speedrunner', 'game_reviewer', 'tournament_host', 'gaming_coach', 'content_creator'],
          '11': ['philosopher_david', 'ethics_expert', 'logic_master', 'metaphysics_prof', 'ancient_wisdom', 'modern_thinker', 'moral_philosopher', 'existentialist', 'stoic_sage', 'debate_champion', 'critical_thinker', 'philosophy_student', 'wisdom_seeker', 'thought_leader', 'consciousness_explorer', 'free_will_advocate', 'determinism_defender', 'nihilist_nick'],
          '12': ['nomad_lisa', 'backpacker_tom', 'world_traveler', 'adventure_seeker', 'culture_explorer', 'solo_traveler', 'family_vacationer', 'budget_backpacker', 'luxury_traveler', 'travel_blogger', 'photographer_wanderer', 'hostel_hopper', 'airbnb_host', 'travel_agent', 'tour_guide', 'expedition_leader', 'travel_writer', 'destination_expert'],
          '13': ['eco_warrior', 'green_activist', 'climate_scientist', 'sustainability_expert', 'renewable_energy', 'conservation_biologist', 'environmental_lawyer', 'green_tech', 'zero_waste', 'permaculture_farmer', 'wildlife_protector', 'ocean_defender', 'forest_guardian', 'solar_advocate', 'wind_power', 'electric_vehicle', 'green_building', 'carbon_neutral']
        };

        const pool = participantPools[roomId as keyof typeof participantPools] || participantPools['1'];
        const participants: RoomParticipant[] = [];
        
        // Add room creator as host
        participants.push({
          user: { id: `host_${roomId}`, username: roomCreator, isOnline: true },
          isSpeaking: Math.random() > 0.7,
          isMuted: false,
          isRequestingToSpeak: false,
          joinedAt: new Date(Date.now() - Math.random() * 8 * 60 * 60 * 1000),
          isModerator: true,
          isHost: true,
          isSpeaker: true
        });

        // Add 2-4 speakers
        const speakerCount = Math.min(4, Math.floor(Math.random() * 3) + 2);
        for (let i = 0; i < speakerCount && participants.length < participantCount - 1; i++) {
          const username = pool[Math.floor(Math.random() * pool.length)];
          if (!participants.find(p => p.user.username === username)) {
            participants.push({
              user: { id: `speaker_${roomId}_${i}`, username, isOnline: true },
              isSpeaking: Math.random() > 0.6,
              isMuted: Math.random() > 0.8,
              isRequestingToSpeak: false,
              joinedAt: new Date(Date.now() - Math.random() * 6 * 60 * 60 * 1000),
              isModerator: false,
              isHost: false,
              isSpeaker: true
            });
          }
        }

        // Add listeners
        while (participants.length < participantCount - 1) {
          const username = pool[Math.floor(Math.random() * pool.length)];
          if (!participants.find(p => p.user.username === username)) {
            participants.push({
              user: { id: `listener_${roomId}_${participants.length}`, username, isOnline: Math.random() > 0.1 },
              isSpeaking: false,
              isMuted: true,
              isRequestingToSpeak: Math.random() > 0.85,
              joinedAt: new Date(Date.now() - Math.random() * 4 * 60 * 60 * 1000),
              isModerator: false,
              isHost: false,
              isSpeaker: false,
              speakerRequestedAt: Math.random() > 0.85 ? new Date() : undefined
            });
          }
        }

        // Add current user
        participants.push({
          user,
          isSpeaking: role === 'speaker',
          isMuted: false,
          isRequestingToSpeak: false,
          joinedAt: new Date(),
          isModerator: false,
          isHost: false,
          isSpeaker: role === 'speaker'
        });

        return participants;
      };

    const mockParticipants = generateParticipants(room.id, room.createdBy, room.participantCount);
    setParticipants(mockParticipants);
    
    // Mock speaker requests for host view
    if (room.createdBy === user.username) {
      setSpeakerRequests([
        {
          userId: 'listener1',
          username: 'bob_design',
          requestedAt: new Date()
        }
      ]);
    }
    
    // Update voice state based on role
    setVoiceState(prev => ({
      ...prev,
      isConnected: true,
      hasPermission: role === 'speaker'
    }));
    
    console.log('Successfully joined room:', room.name);
    setIsJoining(false);
  };

  const requestToJoinPrivateRoom = (roomId: string, role: 'speaker' | 'listener') => {
    if (!user) return;
    
    const room = rooms.find(r => r.id === roomId);
    if (!room) return;
    
    const newRequest: JoinRequest = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      username: user.username,
      roomId,
      roomName: room.name,
      requestedAt: new Date(),
      status: 'pending'
    };
    
    setPendingJoinRequest(newRequest);
    
    // In a real app, this would be sent to the server and the room owner would be notified
    
    // Simulate notification to room owner (in a real app, this would be handled by the server)
    if (room.createdBy !== user.username) {
      // Add to join requests for the room owner
      setJoinRequests(prev => [...prev, newRequest]);
    }
  };

  const approveJoinRequest = (requestId: string) => {
    const request = joinRequests.find(r => r.id === requestId);
    if (!request) return;
    
    // Remove from join requests
    setJoinRequests(prev => prev.filter(r => r.id !== requestId));
    
    // Update request status
    const approvedRequest = { ...request, status: 'approved' as const };
    
    // If this is the current user's request, join the room
    if (request.userId === user?.id) {
      setPendingJoinRequest(null);
      // Automatically join the room
      setTimeout(() => {
        joinRoom(request.roomId, 'listener');
      }, 100);
    }
  };

  const denyJoinRequest = (requestId: string) => {
    const request = joinRequests.find(r => r.id === requestId);
    if (!request) return;
    
    // Remove from join requests
    setJoinRequests(prev => prev.filter(r => r.id !== requestId));
    
    // If this is the current user's request, clear pending request
    if (request.userId === user?.id) {
      setPendingJoinRequest({ ...request, status: 'denied' });
      // Clear after showing denial message
      setTimeout(() => {
        setPendingJoinRequest(null);
      }, 3000);
    }
  };

  const toggleRecording = () => {
    if (!currentRoom || !user) return;
    
    const updatedRoom = { ...currentRoom };
    
    if (currentRoom.isRecording) {
      // Stop recording
      updatedRoom.isRecording = false;
      updatedRoom.recordingStartedAt = undefined;
    } else {
      // Start recording
      updatedRoom.isRecording = true;
      updatedRoom.recordingStartedAt = new Date();
    }
    
    setCurrentRoom(updatedRoom);
    
    // Update the room in the rooms list
    setRooms(prev => prev.map(room => 
      room.id === currentRoom.id ? updatedRoom : room
    ));
  };

  const getRoomDuration = (): number => {
    if (!currentRoom?.startedAt) return 0;
    
    const now = new Date();
    const startTime = new Date(currentRoom.startedAt);
    const durationMs = now.getTime() - startTime.getTime();
    return Math.floor(durationMs / (1000 * 60)); // Convert to minutes
  };

  const endRoom = async (): Promise<void> => {
    if (!currentRoom || !user) return;
    
    try {
      console.log('🏁 Ending room:', currentRoom.name);
      
      let recordingUrl: string | undefined;
      
      // If auto-recording is active, stop it and upload
      if (audioRecording.isRecording) {
        console.log('🎙️ Stopping auto-recording and uploading...');
        
        // Stop the recording
        audioRecording.stopRecording();
        
        // Wait a moment for the recording to finalize
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // The recording will be automatically uploaded by the useAudioRecording hook
        // We'll get the URL from the upload process
      }
      
      // Update room status to ended in Supabase
      await endRoomService(currentRoom.id, recordingUrl);
      
      console.log('✅ Room ended successfully');
      
      // Clean up local state
      audioRecording.cleanup();
      setCurrentRoom(null);
      setParticipants([]);
      setSpeakerRequests([]);
      setJoinRequests([]);
      setPendingJoinRequest(null);
      setUserRole(null);
      setVoiceState({
        isMuted: false,
        isDeafened: false,
        audioLevel: 0,
        isConnected: false,
        hasPermission: false
      });
      
    } catch (error) {
      console.error('❌ Failed to end room:', error);
      throw error;
    }
  };

  const cancelJoinRequest = () => {
    if (pendingJoinRequest) {
      setJoinRequests(prev => prev.filter(r => r.id !== pendingJoinRequest.id));
      setPendingJoinRequest(null);
    }
  };

  const leaveRoom = () => {
    // Stop auto-recording if it's running
    if (audioRecording.isRecording) {
      audioRecording.stopRecording();
    }
    
    // Cleanup audio recording resources
    audioRecording.cleanup();
    
    setCurrentRoom(null);
    setParticipants([]);
    setSpeakerRequests([]);
    setJoinRequests([]);
    setPendingJoinRequest(null);
    setUserRole(null);
    setVoiceState({
      isMuted: false,
      isDeafened: false,
      audioLevel: 0,
      isConnected: false,
      hasPermission: false
    });
  };

  const requestSpeakerRole = () => {
    if (!user) return;
    
    // Add to speaker requests
    const newRequest: SpeakerRequest = {
      userId: user.id,
      username: user.username,
      requestedAt: new Date()
    };
    setSpeakerRequests(prev => [...prev, newRequest]);
    
    // Update participant status
    setParticipants(prev => prev.map(p => 
      p.user.id === user.id 
        ? { ...p, isRequestingToSpeak: true, speakerRequestedAt: new Date() }
        : p
    ));
  };

  const approveSpeakerRequest = (userId: string) => {
    const currentSpeakers = participants.filter(p => p.isSpeaker).length;
    if (currentSpeakers >= roomSettings.maxSpeakers) {
      return; // Max speakers reached
    }
    
    // Remove from requests
    setSpeakerRequests(prev => prev.filter(req => req.userId !== userId));
    
    // Update participant to speaker
    setParticipants(prev => prev.map(p => 
      p.user.id === userId 
        ? { 
            ...p, 
            isSpeaker: true, 
            isRequestingToSpeak: false,
            speakerRequestedAt: undefined
          }
        : p
    ));
  };

  const denySpeakerRequest = (userId: string) => {
    // Remove from requests
    setSpeakerRequests(prev => prev.filter(req => req.userId !== userId));
    
    // Update participant status
    setParticipants(prev => prev.map(p => 
      p.user.id === userId 
        ? { 
            ...p, 
            isRequestingToSpeak: false,
            speakerRequestedAt: undefined
          }
        : p
    ));
  };

  const removeSpeaker = (userId: string) => {
    setParticipants(prev => prev.map(p => 
      p.user.id === userId 
        ? { 
            ...p, 
            isSpeaker: false, 
            isSpeaking: false,
            isRequestingToSpeak: false
          }
        : p
    ));
  };

  const promoteSpeaker = (userId: string) => {
    const currentSpeakers = participants.filter(p => p.isSpeaker).length;
    if (currentSpeakers >= roomSettings.maxSpeakers) {
      return; // Max speakers reached
    }
    
    setParticipants(prev => prev.map(p => 
      p.user.id === userId 
        ? { ...p, isSpeaker: true }
        : p
    ));
  };

  const toggleParticipantMute = (userId: string) => {
    if (!user) return;
    
    // Check if user has permission to mute this participant
    const targetParticipant = participants.find(p => p.user.id === userId);
    const currentUserParticipant = participants.find(p => p.user.id === user.id);
    
    if (!targetParticipant) {
      console.error('Participant not found:', userId);
      return;
    }
    
    // Only allow self-mute or host muting others
    const canMute = userId === user.id || currentUserParticipant?.isHost;
    
    if (!canMute) {
      console.warn('Permission denied: Cannot mute this participant');
      return;
    }
    
    setParticipants(prev => prev.map(p => 
      p.user.id === userId 
        ? { ...p, isMuted: !p.isMuted }
        : p
    ));
    
    // If muting self, update voice state
    if (userId === user.id) {
      setVoiceState(prev => ({ ...prev, isMuted: !prev.isMuted }));
    }
  };

  const setParticipantMute = (userId: string, muted: boolean) => {
    if (!user) return;
    
    // Check if user has permission to mute this participant
    const targetParticipant = participants.find(p => p.user.id === userId);
    const currentUserParticipant = participants.find(p => p.user.id === user.id);
    
    if (!targetParticipant) {
      console.error('Participant not found:', userId);
      return;
    }
    
    // Only allow self-mute or host muting others
    const canMute = userId === user.id || currentUserParticipant?.isHost;
    
    if (!canMute) {
      console.warn('Permission denied: Cannot mute this participant');
      return;
    }
    
    setParticipants(prev => prev.map(p => 
      p.user.id === userId 
        ? { ...p, isMuted: muted }
        : p
    ));
    
    // If muting self, update voice state
    if (userId === user.id) {
      setVoiceState(prev => ({ ...prev, isMuted: muted }));
    }
  };

  const requestToSpeak = requestSpeakerRole; // Backward compatibility

  const stopSpeaking = () => {
    if (!user) return;
    setParticipants(prev => prev.map(p => 
      p.user.id === user.id 
        ? { ...p, isSpeaking: false, isRequestingToSpeak: false, isSpeaker: false }
        : p
    ));
  };

  const toggleMute = () => {
    setVoiceState(prev => ({ ...prev, isMuted: !prev.isMuted }));
  };

  const toggleDeafen = () => {
    setVoiceState(prev => ({ ...prev, isDeafened: !prev.isDeafened }));
  };

  const switchRole = (newRole: 'speaker' | 'listener') => {
    if (!user || !currentRoom) return;
    
    // Check if switching to speaker and room has reached max speakers
    if (newRole === 'speaker') {
      const currentSpeakers = participants.filter(p => p.isSpeaker && p.user.id !== user.id).length;
      if (currentSpeakers >= roomSettings.maxSpeakers) {
        // Can't become speaker if max speakers reached
        return;
      }
    }
    
    setUserRole({ type: newRole, canSpeak: newRole === 'speaker' });
    
    // Update participant list
    setParticipants(prev => prev.map(p => 
      p.user.id === user.id 
        ? { 
            ...p, 
            isSpeaker: newRole === 'speaker',
            isSpeaking: false, // Start muted
            isRequestingToSpeak: false
          }
        : p
    ));
    
    // Update voice state
    setVoiceState(prev => ({
      ...prev,
      hasPermission: newRole === 'speaker',
      isMuted: newRole === 'listener' ? true : prev.isMuted
    }));
  };

  const refreshRooms = () => {
    // Simulate refreshing room list
    setRooms(prev => [...prev]);
  };

  return (
    <RoomContext.Provider value={{
      rooms,
      currentRoom,
      participants,
      voiceState,
      userRole,
      isJoining,
      speakerRequests,
      roomSettings,
      joinRequests,
      pendingJoinRequest,
      createRoom,
      joinRoom,
      leaveRoom,
      requestToSpeak,
      stopSpeaking,
      toggleMute,
      toggleDeafen,
      refreshRooms,
      switchRole,
      requestSpeakerRole,
      approveSpeakerRequest,
      denySpeakerRequest,
      removeSpeaker,
      promoteSpeaker,
      toggleParticipantMute,
      setParticipantMute,
      requestToJoinPrivateRoom,
      approveJoinRequest,
      denyJoinRequest,
      cancelJoinRequest,
      toggleRecording,
      getRoomDuration,
      endRoom,
      autoRecordingEnabled,
      setAutoRecordingEnabled,
      audioRecording
    }}>
      {children}
    </RoomContext.Provider>
  );
};
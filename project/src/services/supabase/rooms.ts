import { supabase } from '../../config/supabase'
import { Room, RoomParticipant, JoinRequest, SpeakerRequest } from '../../types'

// Create a new room
export const createRoom = async (room: Omit<Room, 'id' | 'createdAt'>): Promise<Room> => {
  try {
    const { data, error } = await supabase
      .from('rooms')
      .insert([
        {
          name: room.name,
          description: room.description,
          created_by: room.createdBy,
          is_private: room.isPrivate,
          max_participants: room.maxParticipants,
          is_scheduled: room.isScheduled,
          scheduled_for: room.scheduledFor?.toISOString(),
          is_recording: room.isRecording,
          started_at: room.startedAt?.toISOString(),
          ended_at: room.endedAt?.toISOString(),
          recording_started_at: room.recordingStartedAt?.toISOString(),
          participant_count: room.participantCount,
          current_speaker: room.currentSpeaker,
          duration: room.duration || 0
        }
      ])
      .select()
      .single()

    if (error) throw error

    return convertSupabaseRoom(data)
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Get all rooms
export const getRooms = async (): Promise<Room[]> => {
  try {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    return data.map(convertSupabaseRoom)
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Get room by ID
export const getRoomById = async (roomId: string): Promise<Room | null> => {
  try {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('id', roomId)
      .single()

    if (error) throw error

    return convertSupabaseRoom(data)
  } catch (error) {
    return null
  }
}

// Update room
export const updateRoom = async (roomId: string, updates: Partial<Room>): Promise<void> => {
  try {
    const { error } = await supabase
      .from('rooms')
      .update({
        name: updates.name,
        description: updates.description,
        is_private: updates.isPrivate,
        max_participants: updates.maxParticipants,
        is_recording: updates.isRecording,
        started_at: updates.startedAt?.toISOString(),
        ended_at: updates.endedAt?.toISOString(),
        recording_started_at: updates.recordingStartedAt?.toISOString(),
        participant_count: updates.participantCount,
        current_speaker: updates.currentSpeaker,
        duration: updates.duration,
        updated_at: new Date().toISOString()
      })
      .eq('id', roomId)

    if (error) throw error
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Delete room
export const deleteRoom = async (roomId: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('rooms')
      .delete()
      .eq('id', roomId)

    if (error) throw error
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Join requests
export const createJoinRequest = async (request: Omit<JoinRequest, 'id' | 'requestedAt'>): Promise<JoinRequest> => {
  try {
    const { data, error } = await supabase
      .from('join_requests')
      .insert([
        {
          user_id: request.userId,
          username: request.username,
          room_id: request.roomId,
          room_name: request.roomName,
          status: request.status
        }
      ])
      .select()
      .single()

    if (error) throw error

    return convertSupabaseJoinRequest(data)
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Get join requests for a room
export const getJoinRequests = async (roomId: string): Promise<JoinRequest[]> => {
  try {
    const { data, error } = await supabase
      .from('join_requests')
      .select('*')
      .eq('room_id', roomId)
      .eq('status', 'pending')
      .order('created_at', { ascending: true })

    if (error) throw error

    return data.map(convertSupabaseJoinRequest)
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Update join request status
export const updateJoinRequestStatus = async (requestId: string, status: 'approved' | 'denied'): Promise<void> => {
  try {
    const { error } = await supabase
      .from('join_requests')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', requestId)

    if (error) throw error
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Speaker requests
export const createSpeakerRequest = async (request: Omit<SpeakerRequest, 'requestedAt'>): Promise<SpeakerRequest> => {
  try {
    const { data, error } = await supabase
      .from('speaker_requests')
      .insert([
        {
          user_id: request.userId,
          username: request.username,
          room_id: request.roomId
        }
      ])
      .select()
      .single()

    if (error) throw error

    return convertSupabaseSpeakerRequest(data)
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Get speaker requests for a room
export const getSpeakerRequests = async (roomId: string): Promise<SpeakerRequest[]> => {
  try {
    const { data, error } = await supabase
      .from('speaker_requests')
      .select('*')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })

    if (error) throw error

    return data.map(convertSupabaseSpeakerRequest)
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Delete speaker request
export const deleteSpeakerRequest = async (userId: string, roomId: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('speaker_requests')
      .delete()
      .eq('user_id', userId)
      .eq('room_id', roomId)

    if (error) throw error
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Room participants
export const addParticipant = async (roomId: string, userId: string, role: 'speaker' | 'listener'): Promise<void> => {
  try {
    const { error } = await supabase
      .from('participants')
      .insert([
        {
          room_id: roomId,
          user_id: userId,
          role,
          is_muted: role === 'listener',
          is_speaking: false,
          is_requesting_to_speak: false
        }
      ])

    if (error) throw error
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Remove participant
export const removeParticipant = async (roomId: string, userId: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('participants')
      .delete()
      .eq('room_id', roomId)
      .eq('user_id', userId)

    if (error) throw error
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Get room participants
export const getRoomParticipants = async (roomId: string): Promise<RoomParticipant[]> => {
  try {
    const { data, error } = await supabase
      .from('participants')
      .select(`
        *,
        users (
          id,
          username,
          avatar_url,
          bio
        )
      `)
      .eq('room_id', roomId)

    if (error) throw error

    return data.map(convertSupabaseParticipant)
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Subscribe to room changes
export const subscribeToRoom = (roomId: string, callback: (room: Room) => void) => {
  return supabase
    .channel(`room:${roomId}`)
    .on('postgres_changes', 
      { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` },
      (payload) => {
        if (payload.new) {
          callback(convertSupabaseRoom(payload.new))
        }
      }
    )
    .subscribe()
}

// Subscribe to room participants
export const subscribeToRoomParticipants = (roomId: string, callback: (participants: RoomParticipant[]) => void) => {
  return supabase
    .channel(`participants:${roomId}`)
    .on('postgres_changes',
      { event: '*', schema: 'public', table: 'participants', filter: `room_id=eq.${roomId}` },
      async () => {
        // Refetch participants when changes occur
        const participants = await getRoomParticipants(roomId)
        callback(participants)
      }
    )
    .subscribe()
}

// End room and upload recording
export const endRoom = async (roomId: string, recordingUrl?: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('rooms')
      .update({
        status: 'ended',
        ended_at: new Date().toISOString(),
        recording_url: recordingUrl || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', roomId)

    if (error) throw error
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Helper functions to convert Supabase data to our types
const convertSupabaseRoom = (data: any): Room => ({
  id: data.id,
  name: data.name,
  description: data.description,
  createdBy: data.created_by,
  createdAt: new Date(data.created_at),
  startedAt: data.started_at ? new Date(data.started_at) : undefined,
  endedAt: data.ended_at ? new Date(data.ended_at) : undefined,
  scheduledFor: data.scheduled_for ? new Date(data.scheduled_for) : undefined,
  isScheduled: data.is_scheduled || false,
  participantCount: data.participant_count || 0,
  currentSpeaker: data.current_speaker,
  isPrivate: data.is_private || false,
  maxParticipants: data.max_participants || 50,
  isRecording: data.is_recording || false,
  recordingStartedAt: data.recording_started_at ? new Date(data.recording_started_at) : undefined,
  duration: data.duration || 0
})

const convertSupabaseJoinRequest = (data: any): JoinRequest => ({
  id: data.id,
  userId: data.user_id,
  username: data.username,
  roomId: data.room_id,
  roomName: data.room_name,
  requestedAt: new Date(data.created_at),
  status: data.status
})

const convertSupabaseSpeakerRequest = (data: any): SpeakerRequest => ({
  userId: data.user_id,
  username: data.username,
  requestedAt: new Date(data.created_at)
})

const convertSupabaseParticipant = (data: any): RoomParticipant => ({
  user: {
    id: data.users.id,
    username: data.users.username,
    avatar: data.users.avatar_url,
    isOnline: true,
    bio: data.users.bio || ''
  },
  isSpeaking: data.is_speaking || false,
  isMuted: data.is_muted || false,
  isRequestingToSpeak: data.is_requesting_to_speak || false,
  joinedAt: new Date(data.created_at),
  isModerator: data.is_moderator || false,
  isHost: data.is_host || false,
  isSpeaker: data.role === 'speaker',
  speakerRequestedAt: data.speaker_requested_at ? new Date(data.speaker_requested_at) : undefined
})